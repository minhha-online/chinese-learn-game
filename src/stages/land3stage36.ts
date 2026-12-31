// A Cake by the Half Kilo (design/stage-36-plan.md): Stage 36, in Land 3 (HSK 3).
// Chapter 36A pays at the market, and finds out on a scale that two orders are one. Chapter 36B buys fresh fruit, from a basket with two labels.
// Chapter 36C packs the cake whose receipt fits the first order, and looks under the lid of its box.
import { say, sfx } from '../audio';
import { lineOf } from '../content/content';
import type { Both } from '../game/types';
import { PARTS, wonCard } from '../play/cards';
import { counted, fresh, poof, told } from '../play/feedback';
import { hour, onMeadow, place } from '../play/meadow/life';
import { tomorrow } from '../play/meadow/support';
import { later } from '../play/meadow/timers';
import { mend } from '../play/mend';
import { order as errands, type Errand } from '../play/order';
import { V, g, paint, q, solved, to, type Step, type Target } from '../play/play';
import { type Call, type Row, one } from '../play/rows';
import { FOUR } from '../play/views';
import { clearCloth, type Guest, type Thing } from '../world/picnic';
import { burst } from '../world/scene';
import { gaps, impostor, lies, show, teach } from './feast';
import { readTo } from './journey';
import { at, beside, readable } from './lost';
import { put, tell } from './picnic';
import { halves } from './school';
import { ROOM, shine, thing } from './shop';
import { hearFour } from './stop';

/** The new words of the three chapters (20 HSK 3 entries). */
export const CAKE_A = ['银行', '银行卡', '信用卡', '角', '毛', '斤', '公斤'];
export const CAKE_B = ['一共', '香蕉', '西瓜', '新鲜', '糖', '加', '甜'];
export const CAKE_C = ['蛋糕', '冰', '冰激凌', '种', '差不多', '极'];

const BAKER = V('Người bán bánh', 'The baker'), SOMEBODY = V('Giọng ai đó', 'Somebody’s voice');
const GOLD = [0xffc23a, 0xfff1cf, 0xff8a2a], GREY = [0x8f8aa8, 0xffffff];

/** At the market, in the morning. */
const stalls = (s: Step): Step => { const { enter } = s; return at('market')(Object.assign(s, { enter: () => { hour(.3); enter?.(); } })); };
const baker = (x: number, z: number, more: Partial<Guest> = {}): void => put('baker', x, z, more);
const an = (x: number, z: number, more: Partial<Guest> = {}): void => put('an', x, z, more);
/** Shows one thing alone while a character is taught. */
const alone = (what: Thing, size = 1.1) => (): void => { clearCloth(); show(what, 0, -2, size); shine(); };

/** Something to find out by trying, with no word at stake: only the right thing at the right time goes on, and every other answers in its own way. */
interface Trial { id: string; x: number; z?: number; button: Both; /** Is this what helps now? */ right: () => boolean; act: () => Both | null }
const tryOut = (o: { next: string; line: string; label: Both; say: Both; after: Both; lay: () => void; start: () => void; /** Where Wukong stands at first, so that he hides nothing. */ from?: number; trials: Trial[] }): Step => ({
  who: 'villager', name: () => BAKER, label: o.label, next: o.next, max: 4, apart: true, watch: () => FOUR, at: () => ({ x: 0, z: 1 }), line: lineOf(o.line), say: o.say, after: o.after,
  enter: () => { place(o.from ?? -1.6, 5.2); q.look = 0; o.start(); clearCloth(); o.lay(); },
  go: () => o.trials.map((t): Target => ({ x: t.x, z: t.z ?? 1.4, reach: .95, y: 3.6, id: t.id, button: t.button, poor: !t.right(), act: () => {
    const good = t.right(), told = t.act();
    if (!told) { burst(t.x, 1.8, .4, 44, GOLD, 6); solved(lineOf(o.line)); return; }
    if (good) sfx.tap(); else sfx.thud(); burst(t.x, 1.6, .4, 18, good ? GOLD : GREY); clearCloth(); o.lay(); q.msg = told; paint();
  } })),
});

// ---- Chapter 36A: One price twice --------------------------------------------------------------------------------------------------------
const COUNTER: Row = {
  credit: one(0, 'ckcredit', 'Thẻ vàng ghi CREDIT, mua trước trả sau: 信用卡.', 'The gold card says CREDIT: buy now, pay later: 信用卡.'),
  bank: one(1, 'ckbank', 'Tòa nhà có cột và đồng tiền vàng: 银行.', 'The house with columns and a gold coin: 银行.'),
  jiao: one(2, 'ckjiao', 'Bảng giá còn trống một đồng xu năm hào: 五角.', 'The price is one coin of five jiao short: 五角.', .95),
  card: one(3, 'ckcard', 'Thẻ xanh có hình ngân hàng: 银行卡.', 'The blue card with a bank on it: 银行卡.'),
};
const PAYS = {
  bank: V('Câu này là 银行在前面: NGÂN HÀNG ở phía trước.', 'It says 银行在前面: the BANK is up ahead.'), card: V('Câu này là 这是我的银行卡: đây là THẺ NGÂN HÀNG.', 'It says 这是我的银行卡: this is a BANK CARD.'),
  credit: V('Câu này là 我有信用卡: mình có THẺ TÍN DỤNG.', 'It says 我有信用卡: I have a CREDIT CARD.'), jiao: V('Câu này là 还差五角: còn thiếu năm HÀO.', 'It says 还差五角: it is still five JIAO short.'),
};
const PAY_CALLS: Call[] = [
  { need: 'jiao', words: ['角'], short: 'l3s36_jiao', full: 'l3s36_jiao_not', meant: PAYS.jiao },
  { need: 'card', words: ['银行卡'], short: 'l3s36_card', full: 'l3s36_card_not', meant: PAYS.card },
  { need: 'bank', words: ['银行'], short: 'l3s36_bank', full: 'l3s36_bank_not', meant: PAYS.bank },
  { need: 'credit', words: ['信用卡'], short: 'l3s36_credit', full: 'l3s36_credit_not', meant: PAYS.credit },
];
/** A kilogram and two jin weigh the same, so they never stand in one row. */
const PRICES: Row = {
  mao: one(0, 'ckmao', 'Cây nến giá 0.5 tệ: 五毛钱.', 'A candle for 0.5 yuan: 五毛钱.'),
  bank: one(1, 'ckbank', 'Đây là ngân hàng: 银行.', 'This is the bank: 银行.'),
  cake: one(2, 'ckcake', 'Đây là cái bánh kem. Không ai nhắc tới nó.', 'This is the cake. Nobody spoke of it.'),
  kilo: one(3, 'ckkilo', 'Bảng giá hỏi: 1 公斤 bao nhiêu tệ?', 'A price tag that asks: how much for 1 公斤?'),
};
const PRICE_CALLS: Call[] = [
  { need: 'kilo', words: ['公斤'], short: 'l3s36_kilo', full: 'l3s36_kilo_not', meant: V('一公斤多少钱: một KI-LÔ-GAM bao nhiêu tiền?', '一公斤多少钱: how much is one KILOGRAM?') },
  { need: 'mao', words: ['毛'], short: 'l3s36_mao', full: 'l3s36_mao_not', meant: V('只要五毛钱: chỉ năm HÀO thôi.', '只要五毛钱: it is only five MAO.') },
  { need: 'bank', words: ['银行'], short: 'l3s36_bank', full: 'l3s36_bank_not', meant: PAYS.bank },
];
const DIALS: Row = {
  five: one(0, 'ckfive', 'Kim chỉ số 5: 五斤.', 'The needle is on 5: 五斤.', .95), two: one(1, 'cktwo', 'Kim chỉ số 2: 两斤.', 'The needle is on 2: 两斤.', .95),
  one: one(2, 'ckone', 'Kim chỉ số 1: 一斤.', 'The needle is on 1: 一斤.', .95), three: one(3, 'ckthree', 'Kim chỉ số 3: 三斤.', 'The needle is on 3: 三斤.', .95),
};
const DIAL_CALLS: Call[] = [
  { need: 'three', words: ['斤'], short: 'l3s36_three', full: 'l3s36_three_not', meant: V('我要三斤: mình muốn BA CÂN TA.', '我要三斤: I want THREE JIN.') },
  { need: 'five', words: ['斤'], short: 'l3s36_five', full: 'l3s36_five_not', meant: V('我要五斤: mình muốn NĂM CÂN TA.', '我要五斤: I want FIVE JIN.') },
  { need: 'two', words: ['斤'], short: 'l3s36_two', full: 'l3s36_two_not', meant: V('我要两斤: mình muốn HAI CÂN TA.', '我要两斤: I want TWO JIN.') },
];

/** The beam scale: weights of one jin against one kilogram. */
let jin = 0;
const weighStep = (): Step => tryOut({
  next: 'l3s36a_signs', line: 'l3s36_equal', label: V('Cân thử hai tờ đơn', 'Weigh the two orders'),
  say: V('Một đơn ghi 2 斤, đơn kia ghi 1 公斤. Đĩa bên phải đã có quả cân 1公斤. Đặt từng quả 1斤 vào đĩa bên trái cho cân thăng bằng, rồi rung chuông!', 'One order says 2 斤, the other 1 公斤. A weight of 1公斤 lies on the right pan. Put weights of 1斤 on the left until the scale is level, then ring the bell!'),
  after: V('Thăng bằng rồi! Hai đơn hàng, cùng một cái bánh. Chiếc đĩa của Bát Giới cất đi được rồi.', 'It is level! Two orders, and one and the same cake. Pigsy can put his second fork away.'),
  start: () => { jin = 0; }, lay: () => { show((['ckbalnone', 'ckbalone', 'ckbaltwo', 'ckbalthree'] as const)[jin], 0, -.5, 1.15); baker(-4.3, -1, { r: .5, mood: 'wave' }); an(4.3, -1, { r: -.5 }); },
  trials: [
    { id: 'add', x: -2.2, z: 1.9, button: V('Thêm một quả 1斤', 'Add a weight of 1斤'), right: () => jin < 2, act: () => {
      if (jin === 3) return V('Đĩa cân hết chỗ rồi! Bớt một quả đi.', 'There is no room left on the pan! Take one off.');
      jin++; return [V('', ''), V('一斤: bên phải vẫn nặng hơn. Thêm nữa!', '一斤: the right side is still heavier. One more!'), V('两斤: hai đĩa ngang nhau rồi! Rung chuông đi.', '两斤: the two pans are level! Now ring the bell.'), V('三斤: quá tay rồi! Bên trái chìm xuống.', '三斤: too much! The left side sinks.')][jin]; } },
    { id: 'take', x: 0, z: 2.2, button: V('Bớt một quả', 'Take one off'), right: () => jin > 2, act: () => { if (!jin) return V('Đĩa bên trái còn trống, có gì mà bớt.', 'The left pan is empty: there is nothing to take off.'); jin--; return jin === 2 ? V('两斤: lại ngang nhau rồi! Rung chuông đi.', '两斤: level again! Now ring the bell.') : V('Giờ bên phải lại nặng hơn. Thêm vào thôi!', 'Now the right side is heavier again. Put more on!'); } },
    { id: 'bell', x: 2.2, z: 1.9, button: V('Rung chuông', 'Ring the bell'), right: () => jin === 2, act: () => jin === 2 ? null : V('Keng! Người bán lắc đầu: cân còn nghiêng kìa.', 'Ding! The baker shakes a head: the scale is not level yet.') },
  ],
});

let turnA = 0;
const askPay = (): void => { baker(-3.5, .2, { r: .4, mood: turnA === 0 ? 'wave' : '' }); show((['ckkilo', 'cktwo', 'ckcard'] as const)[turnA] ?? 'ckcard', 3.6, -.3, .75); };
const payAct = (_: string[], right: boolean): void => {
  clearCloth(); if (right) baker(-1.5, .3, { r: .4, mood: 'cheer' }); else put('pigsy', -1.4, .3, { r: .3, mood: 'angry' });
  show(right ? (['ckkilo', 'cktwo', 'ckcard'] as const)[turnA] : (['cat', 'ckfive', 'cksugar'] as const)[turnA], 1.3, 0, .95); poof(right); if (right) turnA++;
};
const PAY_ASKS: Errand[] = [
  { slots: [['一公斤', '一个人'], ['多少', '不要'], ['钱', '水']], want: ['一公斤', '多少', '钱'], about: ['公斤', '多少', '钱'], line: lineOf('l3s36_kilo'), does: payAct,
    say: V('Trước khi mua thì hỏi giá: MỘT KI-LÔ-GAM BAO NHIÊU TIỀN?', 'Ask the price before you buy: HOW MUCH IS ONE KILOGRAM?'), said: V('Mười tệ! Người bán hỏi lại: bạn lấy bao nhiêu?', 'Ten yuan! And the baker asks back: how much would you like?'),
    gag: got => told(got.join(''), `${{ 一公斤: 'Một ki-lô-gam', 一个人: 'Một người' }[got[0]]} ${{ 多少: 'bao nhiêu', 不要: 'không cần' }[got[1]]} ${{ 钱: 'tiền', 水: 'nước' }[got[2]]}.`, `${{ 一公斤: 'One kilogram', 一个人: 'One person' }[got[0]]}: ${{ 多少: 'how much', 不要: 'no' }[got[1]]} ${{ 钱: 'money', 水: 'water' }[got[2]]}.`, [
      V('Bát Giới trèo lên cân. Không bán người! KI-LÔ-GAM là 公斤.', 'Pigsy climbs onto the scale. People are not for sale! A KILOGRAM is 公斤.'), V('Người bán cất luôn bảng giá. BAO NHIÊU là 多少.', 'The baker puts the price tag away. HOW MUCH is 多少.'), V('Người bán bưng ra một xô nước. TIỀN là 钱.', 'The baker brings a bucket of water. MONEY is 钱.')], got, ['一公斤', '多少', '钱']) },
  { slots: [['我', '猫'], ['不要', '要'], ['五斤', '两斤']], want: ['我', '要', '两斤'], about: ['我', '要', '斤'], line: lineOf('l3s36_two'), does: payAct,
    say: V('Tờ đơn đầu tiên ghi số 2. Nói với người bán: MÌNH MUỐN HAI CÂN TA!', 'The first order says 2. Tell the baker: I WANT TWO JIN!'), said: V('Vừa đúng một cái bánh! Giờ thì trả tiền thôi.', 'That is just one cake! Now it is time to pay.'),
    gag: got => told(got.join(''), `${{ 我: 'Mình', 猫: 'Con mèo' }[got[0]]} ${{ 不要: 'không muốn', 要: 'muốn' }[got[1]]} ${{ 五斤: 'năm', 两斤: 'hai' }[got[2]]} cân ta.`, `${{ 我: 'I', 猫: 'The cat' }[got[0]]} ${{ 不要: got[0] === '我' ? 'don’t want' : 'doesn’t want', 要: got[0] === '我' ? 'want' : 'wants' }[got[1]]} ${{ 五斤: 'five', 两斤: 'two' }[got[2]]} jin.`, [
      V('Con mèo leo lên cân và nằm ngủ. MÌNH là 我.', 'The cat climbs onto the scale and falls asleep. I is 我.'), V('Người bán cất cái bánh đi mất. MUỐN là 要!', 'The baker takes the cake away. To WANT is 要!'), V('Năm cân bánh! Cái kệ gãy đôi, Bát Giới mừng rỡ. HAI là 两.', 'Five jin of cake! The shelf breaks, and Pigsy is delighted. TWO is 两.')], got, ['我', '要', '两斤']) },
  { slots: [['那是', '这是'], ['我的', '你的'], ['银行卡', '手机']], want: ['这是', '我的', '银行卡'], about: ['这', '我', '银行卡'], line: lineOf('l3s36_card'), does: payAct,
    say: V('Đưa tấm thẻ xanh có hình ngân hàng ra và nói: ĐÂY LÀ THẺ NGÂN HÀNG CỦA MÌNH!', 'Hold out the blue card with the bank on it, and say: THIS IS MY BANK CARD!'),
    gag: got => told(got.join(''), `${{ 那是: 'Kia', 这是: 'Đây' }[got[0]]} là ${{ 银行卡: 'thẻ ngân hàng', 手机: 'điện thoại' }[got[2]]} của ${{ 我的: 'mình', 你的: 'bạn' }[got[1]]}.`, `${{ 那是: 'That', 这是: 'This' }[got[0]]} is ${{ 我的: 'my', 你的: 'your' }[got[1]]} ${{ 银行卡: 'bank card', 手机: 'phone' }[got[2]]}.`, [
      V('Người bán ngó sang tận ngân hàng bên kia đường. Thứ trong tay là 这!', 'The baker looks all the way across the street. What you hold in your hand is 这!'), V('Người bán vui vẻ cất thẻ vào túi mình. CỦA MÌNH là 我的!', 'The baker gladly pockets the card. MY is 我的!'), V('Bát Giới quẹt cái điện thoại lên bánh kem. THẺ NGÂN HÀNG là 银行卡.', 'Pigsy swipes a phone through the cream. A BANK CARD is 银行卡.')], got, ['这是', '我的', '银行卡']) },
];

const ONE: Record<string, Step> = {
  l3s36a_intro: stalls(halves(tell({
    who: 'villager', name: () => BAKER, line: () => 'l3s36_cake', next: 'l3s36a_teach1', watch: ROOM,
    enter: () => { fresh(); show('ckcake', -3, -3.7, .95); an(-.9, -2.6, { r: -.3 }); baker(1.6, -2.6, { r: -.3, mood: 'wave' }); place(4.9, .7); },
    text: () => V('Vị khách vắng mặt lúc nào cũng đứng dậy chụp ảnh trước miếng đầu tiên. Món bánh mà người ấy thích vẫn còn ở chợ! Nhưng có hai tờ đơn: một tờ ghi hai cân ta, một tờ ghi một ki-lô-gam. Bát Giới đã kiếm sẵn cái nĩa thứ hai.', 'The missing guest always stood up to take a picture before the first bite. The cake she loved is still at the market! But there are two orders: one says two jin, the other one kilogram. Pigsy has already found a second fork.'),
  }))),
  l3s36a_teach1: stalls(teach({
    who: 'sandy', next: 'l3s36a_read',
    list: [
      { ch: '行', word: '银行', say: V('银 là bạc, 行 ở đây đọc là háng, cửa hàng. Cửa hàng giữ bạc: NGÂN HÀNG!', '银 is silver, and 行, said háng here, a trading house. A house for silver: a BANK!'), does: alone('ckbank') },
      { ch: '卡', word: '银行卡', say: V('上 trên và 下 dưới kẹp vào nhau: 卡, tấm THẺ kẹt trong khe máy!', '上 up and 下 down in one: 卡, a CARD stuck in the slot!'), does: alone('ckcard') },
      { ch: '用', word: '信用卡', say: V('信 tin + 用 dùng + 卡 thẻ: được tin thì dùng trước, trả sau. THẺ TÍN DỤNG!', '信 trust + 用 use + 卡 card: they trust you to pay later. A CREDIT CARD!'), does: alone('ckcredit') },
      { ch: '角', word: '角', say: V('Vốn là cái sừng. Mười 角 là một tệ: 角, HÀO!', 'It was a horn once. Ten 角 make one yuan: JIAO!'), does: alone('ckjiao') },
    ],
    after: V('银行 là ngân hàng, 银行卡 là thẻ ngân hàng, 信用卡 là thẻ tín dụng, 角 là hào.', '银行 is a bank, 银行卡 a bank card, 信用卡 a credit card, 角 a tenth of a yuan.'),
  })),
  l3s36a_read: stalls(readTo({
    who: 'sandy', name: V('Lời ghi trên quầy', 'A note on the counter'), label: V('Đọc rồi tới đúng chỗ', 'Read and go there'), button: V('Chỗ này', 'This one'), words: ['银行', '银行卡', '信用卡', '角'], row: COUNTER, next: 'l3s36a_hear1',
    say: V('Quầy bánh dán mấy lời ghi về chuyện trả tiền. Mỗi lời nói về thứ nào?', 'The counter has some notes about paying. Which thing does each one mean?'),
    after: V('Đọc hết rồi! Khách xếp hàng bắt đầu nói chuyện.', 'You read them all! And the people in the queue start to talk.'),
    notices: [
      { line: 'l3s36_credit', words: ['信用卡'], need: 'credit', meant: PAYS.credit, said: V('Đúng thẻ tín dụng! Lời tiếp theo.', 'The credit card! Next note.') },
      { line: 'l3s36_bank', words: ['银行'], need: 'bank', meant: PAYS.bank, said: V('Đúng ngân hàng! Lời tiếp theo.', 'The bank! Next note.') },
      { line: 'l3s36_card', words: ['银行卡'], need: 'card', meant: PAYS.card, said: V('Đúng thẻ ngân hàng! Còn một lời.', 'The bank card! One left.') },
      { line: 'l3s36_jiao', words: ['角'], need: 'jiao', meant: PAYS.jiao, said: V('', '') },
    ],
  })),
  l3s36a_hear1: stalls(hearFour({
    row: COUNTER, calls: PAY_CALLS, next: 'l3s36a_ink1', name: () => SOMEBODY, stand: () => {},
    label: V('Nghe rồi tìm đúng thứ', 'Listen and find it'), button: V('Thứ này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Mỗi người trả tiền một kiểu. Nghe rồi tới đúng thứ họ nói!', 'Everybody pays in their own way. Listen, and go to what they mean!'),
    after: V('Thẻ nào, tiền nào: bạn nghe ra cả!', 'Every card and every coin: you heard them all!'),
  })),
  l3s36a_ink1: stalls(mend({
    who: 'tripitaka', words: ['银行', '银行卡', '信用卡', '角'], trace: true, hide: true, next: 'l3s36a_teach2',
    holes: [
      { hz: '银行', at: 1, caption: V('ngân hàng', 'bank'), line: '银行' },
      { hz: '银行卡', at: 2, caption: V('thẻ ngân hàng', 'bank card'), line: '银行卡' },
      { hz: '信用卡', at: 1, caption: V('thẻ tín dụng', 'credit card'), line: '信用卡' },
      { hz: '还差五角', at: 3, caption: V('còn thiếu năm hào', 'still five jiao short'), line: '角' },
    ],
    say: i => [V('Kem dính nhòe hết chữ trên quầy! “Ngân hàng”: 行.', 'Cream has covered the words on the counter! “Bank”: 行.'), V('“Thẻ ngân hàng”: 卡.', '“Bank card”: 卡.'), V('“Thẻ tín dụng”: 用.', '“Credit card”: 用.'), V('“Còn thiếu năm hào”: 角.', '“Still five jiao short”: 角.')][i],
    after: V('Quầy trả tiền đã rõ ràng. Giờ tới hai tờ đơn!', 'The counter can be read again. Now for the two orders!'),
  })),
  l3s36a_teach2: stalls(teach({
    who: 'tripitaka', next: 'l3s36a_weigh',
    list: [
      { ch: '毛', word: '毛', say: V('Sợi lông 毛: tiền nhẹ như lông. Khi nói, 五毛 và 五角 là cùng một giá!', 'A hair, 毛: money as light as down. 五毛 is how people say 五角: the same price!'), does: alone('ckmao') },
      { ch: '斤', word: '斤', say: V('Cái rìu nhỏ, cũng là CÂN TA của Trung Quốc: nửa ki-lô-gam!', 'A small axe, and the Chinese pound: half a kilogram!'), does: alone('ckone') },
      { ch: '公', word: '公斤', say: V('公 chung + 斤 cân: cân chung của cả thế giới, KI-LÔ-GAM!', '公 shared + 斤 pound: the pound the whole world shares, a KILOGRAM!'), does: alone('ckkilo') },
    ],
    after: V('毛 là hào khi nói, 斤 là nửa ki-lô-gam, 公斤 là ki-lô-gam.', '毛 is what people say for 角, 斤 is half a kilogram, 公斤 a kilogram.'),
  })),
  l3s36a_weigh: stalls(weighStep()),
  l3s36a_signs: stalls(impostor({
    who: 'sandy', words: ['斤', '毛', '公斤', '角'], next: 'l3s36a_hear2',
    say: V('Bát Giới dán lại nhãn cho quầy bánh. Nhãn nào sai?', 'Pigsy has put new labels on the stall. Which label is wrong?'),
    after: V('Nhãn nào cũng đúng! Mà 五角 với 五毛 là cùng một giá.', 'All the labels are right! And 五角 and 五毛 are the same price.'),
    rounds: [
      { said: V('Đúng! Kim chỉ số 2: 两斤. Thêm lượt nữa.', 'Right! The needle is on 2: 两斤. Once more.'), stands: [
        { hz: '五毛', under: thing('ckmao', .9), no: V('0.5 tệ là 五毛: đúng rồi.', '0.5 yuan is 五毛: that is right.'), words: ['毛'] },
        { hz: '五斤', under: thing('cktwo', .9), lies: true, truth: '两斤', words: ['斤'] },
        { hz: '一公斤', under: thing('ckkilo', .9), no: V('Bảng ghi 1公斤: đúng rồi.', 'The tag says 1公斤: that is right.'), words: ['公斤'] },
      ] },
      { said: V('Đúng! 0.5 tệ là 五毛, không phải 五元. Lượt cuối.', 'Right! 0.5 yuan is 五毛, not 五元. Last one.'), stands: [
        { hz: '五元', under: thing('ckmao', .9), lies: true, truth: '五毛', words: ['毛'] },
        { hz: '一斤', under: thing('ckone', .9), no: V('Kim chỉ số 1: 一斤 đúng rồi.', 'The needle is on 1: 一斤 is right.'), words: ['斤'] },
        { hz: '差五角', under: thing('ckjiao', .9), no: V('Còn trống đồng năm hào: 差五角 đúng rồi.', 'The coin of five jiao is missing: 差五角 is right.'), words: ['角'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '三斤', under: thing('ckthree', .9), no: V('Kim chỉ số 3: 三斤 đúng rồi.', 'The needle is on 3: 三斤 is right.'), words: ['斤'] },
        { hz: '五毛', under: thing('ckmao', .9), no: V('0.5 tệ là 五毛: đúng rồi.', '0.5 yuan is 五毛: that is right.'), words: ['毛'] },
        { hz: '五公斤', under: thing('ckkilo', .9), lies: true, truth: '一公斤', words: ['公斤'] },
      ] },
    ],
  })),
  l3s36a_hear2: stalls(hearFour({
    row: PRICES, calls: PRICE_CALLS, next: 'l3s36a_say', name: () => SOMEBODY, stand: () => {},
    label: V('Nghe rồi tìm đúng thứ', 'Listen and find it'), button: V('Thứ này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Khách hỏi giá ồn ào cả chợ. Nghe rồi tới đúng thứ họ nói!', 'The whole market asks for prices. Listen, and go to what they mean!'),
    after: V('Giá nào ra giá nấy! Tới lượt bạn hỏi mua.', 'Every price is clear! Now it is your turn to buy.'),
  })),
  l3s36a_say: stalls(counted(() => { turnA = 0; }, errands(beside(askPay), {
    who: 'wukong', words: ['公斤', '多少', '钱', '我', '要', '斤', '这', '是', '的', '银行卡'], whole: true, next: 'l3s36a_jin',
    after: V('Trả tiền xong! Người bán xé tờ đơn thừa.', 'Paid! The baker tears up the second order.'), rounds: PAY_ASKS,
  }))),
  l3s36a_jin: stalls(hearFour({
    row: DIALS, calls: DIAL_CALLS, next: 'l3s36a_ink2', name: () => SOMEBODY, stand: () => {},
    label: V('Nghe rồi tìm đúng cái cân', 'Listen and find the scale'), button: V('Cái cân này', 'This scale'), next1: V('Đúng số cân! Nghe tiếp.', 'That is the weight! Listen again.'),
    say: V('Mỗi khách lấy mấy cân táo? Nghe rồi nhìn kim đồng hồ!', 'How many jin of apples does each of them want? Listen, and look at the needle!'),
    after: V('Cân nào cũng đủ, chẳng ai bị thiếu!', 'Every weight is right, and nobody goes short!'),
  })),
  l3s36a_ink2: stalls(mend({
    who: 'tripitaka', words: ['毛', '斤', '公斤'], hide: true, next: 'l3s36a_pig',
    holes: [
      { hz: '五毛钱', at: 1, caption: V('năm hào', 'five mao'), line: '毛' },
      { hz: '要两斤', at: 2, caption: V('muốn hai cân ta', 'want two jin'), line: '斤' },
      { hz: '一公斤', at: [1, 2], caption: V('một ki-lô-gam', 'one kilogram'), line: '公斤' },
    ],
    say: i => [V('Viết tờ đơn cuối cùng, từ trí nhớ! “Năm hào”: 毛.', 'Write the one true order, from memory! “Five mao”: 毛.'), V('“Muốn hai cân ta”: 斤.', '“Want two jin”: 斤.'), V('“Một ki-lô-gam”: 公, rồi 斤.', '“One kilogram”: 公, then 斤.')][i],
    after: V('Một tờ đơn, một cái bánh!', 'One order, one cake!'),
  })),
  l3s36a_pig: stalls(readable(lies({
    words: ['角', '斤', '银行卡'], next: 'l3s36a_end',
    say: V('Lượt hai: đổi vai, Bát Giới đứng sau quầy! Khớp thì tới 对, không khớp thì tới 不对!', 'Second pass: roles are swapped, and Pigsy stands behind the counter! If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới trả lại cái tạp dề, có dính chút kem.', 'Pigsy hands the apron back, with a little cream on it.'),
    rounds: [
      { line: lineOf('l3s36_jiao'), honest: true, words: ['角'], no: V('Giá 10.5 tệ mà mới có 10 tệ: 还差五角 là đúng!', 'The price is 10.5 yuan, and there are only 10: 还差五角 is true!'), scene: () => show('ckjiao', 1.4, .1) },
      { line: lineOf('l3s36_three'), honest: true, words: ['斤'], no: V('Kim chỉ số 3: 三斤 là đúng!', 'The needle is on 3: 三斤 is true!'), scene: () => show('ckthree', 1.4, .1) },
      { line: lineOf('l3s36_card'), honest: false, words: ['银行卡'], no: V('Đây là cả tòa ngân hàng 银行, chứ không phải tấm thẻ!', 'This is the whole bank, 银行, and not a card!'), scene: () => show('ckbank', 1.4, .1) },
      { line: lineOf('l3s36_two'), honest: false, words: ['斤'], no: V('Kim chỉ số 5: đây là 五斤, không phải 两斤!', 'The needle is on 5: this is 五斤, not 两斤!'), scene: () => show('ckfive', 1.4, .1) },
    ],
  }))),
  l3s36a_end: stalls({
    who: 'wukong', read: true, apart: true, next: 'l3s36b_intro', watch: () => ROOM, card: () => wonCard(CAKE_A, g),
    enter: () => { show('ckorder', -3.1, -3.7, 1); an(-1, -2.7, { r: .2, mood: 'cheer' }); baker(1.5, -2.6, { r: -.3, mood: 'cheer' }); place(4.9, .6); tomorrow(...CAKE_A); sfx.win(); },
    say: V('Đơn hàng đã xác nhận: một cái bánh, hai cân ta. Bánh còn thiếu trái cây! Nghỉ ở đây hay sang hàng trái cây?', 'The order is confirmed: one cake, two jin. But it still needs fruit! Rest here, or go on to the fruit stall?'),
  }),
};

// ---- Chapter 36B: Fruit on the scale -----------------------------------------------------------------------------------------------------
const FRUIT: Row = {
  fresh: one(0, 'ckfresh', 'Thùng táo bóng loáng, lấp lánh: 新鲜.', 'A crate of shiny, sparkling apples: 新鲜.', .95),
  banana: one(1, 'ckbanana', 'Nải chuối vàng: 香蕉.', 'A bunch of yellow bananas: 香蕉.'),
  sum: one(2, 'cksum', 'Tờ tính tiền cộng lại thành 10 tệ: 一共十元.', 'A bill that adds up to 10 yuan: 一共十元.'),
  melon: one(3, 'ckmelon', 'Quả dưa hấu to hơn cả người: 西瓜.', 'A watermelon bigger than a child: 西瓜.', .95),
};
const FRUITS = {
  sum: V('Câu này là 一共十元: TỔNG CỘNG mười tệ.', 'It says 一共十元: ten yuan IN ALL.'), banana: V('Câu này là 我要香蕉: mình muốn CHUỐI.', 'It says 我要香蕉: I want BANANAS.'),
  melon: V('Câu này là 西瓜真大: quả DƯA HẤU to thật.', 'It says 西瓜真大: the WATERMELON is really big.'), fresh: V('Câu này là 水果很新鲜: trái cây rất TƯƠI.', 'It says 水果很新鲜: the fruit is very FRESH.'),
};
const FRUIT_CALLS: Call[] = [
  { need: 'melon', words: ['西瓜'], short: 'l3s36_melon', full: 'l3s36_melon_not', meant: FRUITS.melon },
  { need: 'fresh', words: ['新鲜'], short: 'l3s36_fresh', full: 'l3s36_fresh_not', meant: FRUITS.fresh },
  { need: 'sum', words: ['一共'], short: 'l3s36_sum', full: 'l3s36_sum_not', meant: FRUITS.sum },
  { need: 'banana', words: ['香蕉'], short: 'l3s36_banana', full: 'l3s36_banana_not', meant: FRUITS.banana },
];
const TASTES: Row = {
  water: one(0, 'ckwater', 'Bình đang rót thêm nước: 加水.', 'The jug pours more water in: 加水.', .95),
  sweet: one(1, 'cksweet', 'Miếng dưa bay ra toàn trái tim: 真甜.', 'A slice of melon that sends out hearts: 真甜.', .95),
  banana: one(2, 'ckbanana', 'Đây là nải chuối. Không ai nhắc tới nó.', 'These are bananas. Nobody spoke of them.'),
  plain: one(3, 'ckplain', 'Mấy viên đường bị gạch chéo: 不要糖.', 'The lumps of sugar are crossed out: 不要糖.', .95),
};
const TASTE_CALLS: Call[] = [
  { need: 'plain', words: ['糖'], short: 'l3s36_sugar', full: 'l3s36_sugar_not', meant: V('不要糖: đừng cho ĐƯỜNG.', '不要糖: no SUGAR.') },
  { need: 'sweet', words: ['甜'], short: 'l3s36_sweet', full: 'l3s36_sweet_not', meant: V('真甜: NGỌT thật!', '真甜: so SWEET!') },
  { need: 'water', words: ['加'], short: 'l3s36_add', full: 'l3s36_add_not', meant: V('请加一点儿水: cho THÊM một chút nước.', '请加一点儿水: please ADD a little water.') },
];

/** The basket with a label on each side. */
let seen = false, back = false;
const basketStep = (): Step => tryOut({
  next: 'l3s36b_teach2', line: 'l3s36_equal', label: V('Xem cả hai mặt', 'Look at both sides'),
  say: V('Bát Giới đòi giỏ dưa khác, ngọt hơn. Mặt này ghi 2斤, 10元. An An thấy mặt kia ghi 1公斤, 10元. Có mấy giỏ dưa? Xoay cái cân rồi trả lời!', 'Pigsy wants another basket, with sweeter melons. This side says 2斤, 10元. An has seen 1公斤, 10元 on the other. How many baskets are there? Turn the scale, then answer!'),
  after: V('Một giỏ thôi! Hai nhãn, một sức nặng, một giá. Dưa thì ngọt như nhau.', 'There is only one! Two labels, one weight, one price. And the melons are just as sweet.'),
  start: () => { seen = back = false; }, lay: () => { show(back ? 'ckbasketback' : 'ckbasket', 0, -.5, 1.2); baker(-4.3, -1, { r: .5, mood: 'wave' }); an(4.3, -1, { r: -.5 }); },
  trials: [
    { id: 'turn', x: -2.2, z: 1.9, button: V('Xoay cái cân', 'Turn the scale'), right: () => !seen, act: () => { back = !back; seen = true; return back ? V('Mặt sau: 1公斤, 10元. Vẫn cái nơ đỏ ấy, vẫn ba quả dưa ấy!', 'The other side: 1公斤, 10元. The same red bow, the same three melons!') : V('Lại là mặt trước: 2斤, 10元. Cái nơ đỏ vẫn ở đó.', 'The front again: 2斤, 10元. The red bow is still there.'); } },
    { id: 'two', x: 0, z: 2.5, button: V('Có hai giỏ', 'There are two'), right: () => false, act: () => seen ? V('Bát Giới tìm khắp gầm bàn mà chẳng thấy giỏ thứ hai. Nhìn cái nơ xem!', 'Pigsy looks under every table, and finds no second basket. Look at the bow!') : V('Bạn mới xem có một mặt. Xoay cái cân đã!', 'You have only seen one side. Turn the scale first!') },
    { id: 'same', x: 2.2, z: 1.9, button: V('Cùng một giỏ', 'It is one basket'), right: () => seen, act: () => seen ? null : V('Có thể lắm, nhưng làm sao biết chắc? Xoay cái cân ra xem đã.', 'Maybe so, but how can you be sure? Turn the scale and look.') },
  ],
});

let turnB = 0;
const askFruit = (): void => { baker(-3.5, .2, { r: .4, mood: turnB === 0 ? 'wave' : '' }); show((['ckbanana', 'ckwater', 'cksum'] as const)[turnB] ?? 'cksum', 3.6, -.3, .75); };
const fruitAct = (_: string[], right: boolean): void => {
  clearCloth(); if (right) baker(-1.5, .3, { r: .4, mood: 'cheer' }); else put('pigsy', -1.4, .3, { r: .3, mood: 'angry' });
  show(right ? (['ckbanana', 'ckwater', 'cksum'] as const)[turnB] : (['ckmelon', 'cksugar', 'ckfive'] as const)[turnB], 1.3, 0, .95); poof(right); if (right) turnB++;
};
const FRUIT_ASKS: Errand[] = [
  { slots: [['猫', '我'], ['要', '不要'], ['西瓜', '香蕉']], want: ['我', '要', '香蕉'], about: ['我', '要', '香蕉'], line: lineOf('l3s36_banana'), does: fruitAct,
    say: V('Trên mặt bánh vẽ mấy lát chuối. Nói: MÌNH MUỐN CHUỐI!', 'The picture of the cake shows slices of banana. Say: I WANT BANANAS!'), said: V('Chuối vào giỏ! Người bán pha trà mời khách, mà trà đặc quá.', 'Bananas in the bag! The baker makes tea for you, but it is far too strong.'),
    gag: got => told(got.join(''), `${{ 猫: 'Con mèo', 我: 'Mình' }[got[0]]} ${{ 要: 'muốn', 不要: 'không muốn' }[got[1]]} ${{ 西瓜: 'dưa hấu', 香蕉: 'chuối' }[got[2]]}.`, `${{ 猫: 'The cat', 我: 'I' }[got[0]]} ${{ 要: got[0] === '我' ? 'want' : 'wants', 不要: got[0] === '我' ? 'don’t want' : 'doesn’t want' }[got[1]]} ${{ 西瓜: 'watermelon', 香蕉: 'bananas' }[got[2]]}.`, [
      V('Con mèo ngửi rồi quay đi. MÌNH là 我.', 'The cat sniffs at it and walks off. I is 我.'), V('Người bán cất cái giỏ xuống gầm bàn. Bỏ 不 đi!', 'The baker puts the basket under the table. Drop the 不!'), V('Quả dưa to quá, đè bẹp cả cái bánh. CHUỐI là 香蕉.', 'The melon is so big that it flattens the cake. BANANAS are 香蕉.')], got, ['我', '要', '香蕉']) },
  { slots: [['别', '请'], ['喝', '加'], ['一点儿糖', '一点儿水']], want: ['请', '加', '一点儿水'], about: ['请', '加', '水'], line: lineOf('l3s36_add'), does: fruitAct,
    say: V('Trà đặc quá! Nhờ người bán: CHO THÊM MỘT CHÚT NƯỚC NHÉ!', 'The tea is much too strong! Ask the baker: PLEASE ADD A LITTLE WATER!'), said: V('Vừa miệng rồi! Giờ cộng lại xem hết bao nhiêu.', 'Just right! Now add it all up.'),
    gag: got => told(got.join(''), `${{ 别: 'Đừng', 请: 'Mời' }[got[0]]} ${{ 喝: 'uống', 加: 'thêm' }[got[1]]} một chút ${{ 一点儿糖: 'đường', 一点儿水: 'nước' }[got[2]]}.`, `${{ 别: 'Don’t', 请: 'Please' }[got[0]]} ${{ 喝: 'drink', 加: 'add' }[got[1]]} a little ${{ 一点儿糖: 'sugar', 一点儿水: 'water' }[got[2]]}.`, [
      V('Người bán rụt tay lại. Muốn nhờ thì dùng 请!', 'The baker draws back at once. To ask nicely, use 请!'), V('Bát Giới uống cạn cả bình. THÊM là 加!', 'Pigsy drinks up the whole jug. To ADD is 加!'), V('Đường đổ vào, trà đặc thành kẹo! NƯỚC là 水.', 'In goes the sugar, and the tea turns into toffee! WATER is 水.')], got, ['请', '加', '一点儿水']) },
  { slots: [['一个', '一共'], ['十', '五'], ['斤', '元']], want: ['一共', '十', '元'], about: ['一共', '十', '元'], line: lineOf('l3s36_sum'), does: fruitAct,
    say: V('3 + 5 + 2 = 10. Báo cho An An: TỔNG CỘNG MƯỜI TỆ!', '3 + 5 + 2 = 10. Tell An: THAT IS TEN YUAN IN ALL!'),
    gag: got => told(got.join(''), `${{ 一个: 'Một cái', 一共: 'Tổng cộng' }[got[0]]} ${{ 十: 'mười', 五: 'năm' }[got[1]]} ${{ 斤: 'cân ta', 元: 'tệ' }[got[2]]}.`, `${{ 一个: 'One is', 一共: 'In all' }[got[0]]} ${{ 十: 'ten', 五: 'five' }[got[1]]} ${{ 斤: 'jin', 元: 'yuan' }[got[2]]}.`, [
      V('An An chỉ trả tiền một quả. TỔNG CỘNG là 一共!', 'An pays for a single apple. IN ALL is 一共!'), V('Thiếu mất một nửa! 3 + 5 + 2 là MƯỜI: 十.', 'Half of it is missing! 3 + 5 + 2 is TEN: 十.'), V('An An xách lên thử: nặng quá! Tiền thì tính bằng 元.', 'An tries to lift it: far too heavy! Money is counted in 元.')], got, ['一共', '十', '元']) },
];

const TWO: Record<string, Step> = {
  l3s36b_intro: stalls(halves(tell({
    who: 'villager', name: () => BAKER, line: () => 'l3s36_fresh', next: 'l3s36b_teach1', watch: ROOM,
    enter: () => { fresh(); show('ckfresh', -3, -3.7, .95); an(-.7, -2.6, { r: -.3 }); baker(1.6, -2.6, { r: -.3, mood: 'wave' }); place(4.9, .7); },
    text: () => V('Người bán khoe trái cây hôm nay rất tươi. An An mở tấm ảnh: chiếc bánh ngày ấy có chuối ở trên, và không rắc đường. Bát Giới thì đòi quả dưa ngọt nhất chợ.', 'The baker says that the fruit is very fresh today. An opens the photograph: the cake had bananas on top that day, and no sugar. And Pigsy wants the sweetest melon in the market.'),
  }))),
  l3s36b_teach1: stalls(teach({
    who: 'sandy', next: 'l3s36b_read',
    list: [
      { ch: '共', word: '一共', say: V('Hai tay cùng nâng một món: 共 chung. 一共 là TỔNG CỘNG!', 'Two hands lift one thing: 共, together. 一共 is IN ALL!'), does: alone('cksum') },
      { ch: '蕉', word: '香蕉', only: PARTS.蕉, say: V('艹 cỏ cây trên đầu, bốn giọt lửa 灬 ở dưới. 香 thơm + 蕉: CHUỐI!', '艹 leaves on top, four drops of fire 灬 below. 香 fragrant + 蕉: a BANANA!'), does: alone('ckbanana') },
      { ch: '瓜', word: '西瓜', say: V('Quả bầu treo trên giàn: 瓜. Quả dưa từ phía tây 西 tới: DƯA HẤU!', 'A gourd hangs on its vine: 瓜. The melon that came from the west, 西: a WATERMELON!'), does: alone('ckmelon') },
      { ch: '鲜', word: '新鲜', only: PARTS.鲜, say: V('鱼 cá ở bên trái. Viết 羊 cừu bên cạnh: hai món phải ăn ngay, TƯƠI!', '鱼, a fish, is on the left. Write 羊, a sheep, beside it: best eaten at once, FRESH!'), does: alone('ckfresh') },
    ],
    after: V('一共 là tổng cộng, 香蕉 là chuối, 西瓜 là dưa hấu, 新鲜 là tươi.', '一共 is in all, 香蕉 a banana, 西瓜 a watermelon, 新鲜 fresh.'),
  })),
  l3s36b_read: stalls(readTo({
    who: 'sandy', name: V('Lời ghi ở hàng trái cây', 'A note at the fruit stall'), label: V('Đọc rồi tới đúng chỗ', 'Read and go there'), button: V('Chỗ này', 'This one'), words: ['一共', '香蕉', '西瓜', '新鲜'], row: FRUIT, next: 'l3s36b_hear1',
    say: V('Hàng trái cây cũng dán lời ghi. Mỗi lời nói về thứ nào?', 'The fruit stall has its notes as well. Which thing does each one mean?'),
    after: V('Đọc hết rồi! Cả chợ đang gọi mua trái cây.', 'You read them all! And the whole market calls for fruit.'),
    notices: [
      { line: 'l3s36_banana', words: ['香蕉'], need: 'banana', meant: FRUITS.banana, said: V('Đúng nải chuối! Lời tiếp theo.', 'The bananas! Next note.') },
      { line: 'l3s36_sum', words: ['一共'], need: 'sum', meant: FRUITS.sum, said: V('Đúng tờ tính tiền! Lời tiếp theo.', 'The bill! Next note.') },
      { line: 'l3s36_melon', words: ['西瓜'], need: 'melon', meant: FRUITS.melon, said: V('Đúng quả dưa hấu! Còn một lời.', 'The watermelon! One left.') },
      { line: 'l3s36_fresh', words: ['新鲜'], need: 'fresh', meant: FRUITS.fresh, said: V('', '') },
    ],
  })),
  l3s36b_hear1: stalls(hearFour({
    row: FRUIT, calls: FRUIT_CALLS, next: 'l3s36b_ink1', name: () => SOMEBODY, stand: () => {},
    label: V('Nghe rồi tìm đúng thứ', 'Listen and find it'), button: V('Thứ này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Khách gọi mua, người bán báo giá. Nghe rồi tới đúng thứ!', 'Some ask for fruit, some tell the price. Listen, and go to the right thing!'),
    after: V('Trái nào, giá nào: bạn nghe ra cả!', 'Every fruit and every price: you heard them all!'),
  })),
  l3s36b_ink1: stalls(mend({
    who: 'tripitaka', words: ['一共', '香蕉', '西瓜', '新鲜'], trace: true, hide: true, next: 'l3s36b_basket',
    get only() { return { 蕉: PARTS.蕉, 鲜: PARTS.鲜 }; },
    holes: [
      { hz: '一共十元', at: 1, caption: V('tổng cộng mười tệ', 'ten yuan in all'), line: '一共' },
      { hz: '我要香蕉', at: 3, caption: V('mình muốn chuối', 'I want bananas'), line: '香蕉' },
      { hz: '西瓜真大', at: 1, caption: V('dưa hấu to thật', 'the melon is really big'), line: '西瓜' },
      { hz: '很新鲜', at: 2, caption: V('rất tươi', 'very fresh'), line: '新鲜' },
    ],
    say: i => [V('Nước dưa bắn tung tóe, chữ trôi hết! “Tổng cộng mười tệ”: 共.', 'Melon juice has washed the words away! “Ten yuan in all”: 共.'), V('“Mình muốn chuối”: 蕉.', '“I want bananas”: 蕉.'), V('“Dưa hấu to thật”: 瓜.', '“The melon is really big”: 瓜.'), V('“Rất tươi”: 鲜.', '“Very fresh”: 鲜.')][i],
    after: V('Bảng giá trái cây sạch bóng. Mà Bát Giới lại cãi nhau vì giỏ dưa!', 'The fruit prices are clean again. And Pigsy has started a quarrel about a basket of melons!'),
  })),
  l3s36b_basket: stalls(basketStep()),
  l3s36b_teach2: stalls(teach({
    who: 'tripitaka', next: 'l3s36b_signs',
    list: [
      { ch: '糖', word: '糖', only: PARTS.糖, say: V('米 gạo nấu lâu thành mật: 糖, ĐƯỜNG! Viết 米 bên trái.', '米, rice, cooked for so long that it turns sweet: 糖, SUGAR! Write 米 on the left.'), does: alone('cksugar') },
      { ch: '加', word: '加', say: V('力 sức + 口 miệng: vừa làm vừa hô, THÊM vào!', '力 strength + 口 mouth: work and shout, and ADD some more!'), does: alone('ckwater') },
      { ch: '甜', word: '甜', only: PARTS.甜, say: V('舌 cái lưỡi ở bên trái. Viết 甘 vị ngon bên cạnh: NGỌT!', '舌, the tongue, is on the left. Write 甘, a good taste, beside it: SWEET!'), does: alone('cksweet') },
    ],
    after: V('糖 là đường, 加 là thêm, 甜 là ngọt.', '糖 is sugar, 加 to add, 甜 sweet.'),
  })),
  l3s36b_signs: stalls(impostor({
    who: 'sandy', words: ['糖', '甜', '加'], next: 'l3s36b_hear2',
    say: V('Đọc kỹ rồi hãy cho đường! Nhãn nào sai?', 'Read first, then add the sugar! Which label is wrong?'),
    after: V('Không ai uống nhầm! Giờ nghe khách gọi món.', 'Nobody gets the wrong cup! Now listen to the orders.'),
    rounds: [
      { said: V('Đúng! Đường bị gạch chéo: 不要糖. Thêm lượt nữa.', 'Right! The sugar is crossed out: 不要糖. Once more.'), stands: [
        { hz: '加水', under: thing('ckwater', .9), no: V('Bình đang rót thêm nước: 加水 đúng rồi.', 'The jug pours more water in: 加水 is right.'), words: ['加'] },
        { hz: '真甜', under: thing('cksweet', .9), no: V('Miếng dưa bay ra toàn trái tim: 真甜 đúng rồi.', 'The melon sends out hearts: 真甜 is right.'), words: ['甜'] },
        { hz: '加糖', under: thing('ckplain', .9), lies: true, truth: '不要糖', words: ['糖', '加'] },
      ] },
      { said: V('Đúng! Đây là nước, không phải đường. Lượt cuối.', 'Right! This is water, and not sugar. Last one.'), stands: [
        { hz: '加糖', under: thing('ckwater', .9), lies: true, truth: '加水', words: ['加', '糖'] },
        { hz: '糖', under: thing('cksugar', .9), no: V('Bát đầy đường viên: 糖 đúng rồi.', 'A bowl full of lumps of sugar: 糖 is right.'), words: ['糖'] },
        { hz: '香蕉', under: thing('ckbanana', .9), no: V('Nải chuối: 香蕉 đúng rồi.', 'A bunch of bananas: 香蕉 is right.'), words: ['糖'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '不要糖', under: thing('ckplain', .9), no: V('Đường bị gạch chéo: 不要糖 đúng rồi.', 'The sugar is crossed out: 不要糖 is right.'), words: ['糖'] },
        { hz: '新鲜', under: thing('ckold', .9), lies: true, truth: '不新鲜', words: ['甜'] },
        { hz: '真甜', under: thing('cksweet', .9), no: V('Miếng dưa bay ra toàn trái tim: 真甜 đúng rồi.', 'The melon sends out hearts: 真甜 is right.'), words: ['甜'] },
      ] },
    ],
  })),
  l3s36b_hear2: stalls(hearFour({
    row: TASTES, calls: TASTE_CALLS, next: 'l3s36b_say', name: () => SOMEBODY, stand: () => {},
    label: V('Nghe rồi tìm đúng món', 'Listen and find it'), button: V('Món này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Ai cũng có khẩu vị riêng. Nghe rồi tới đúng món!', 'Everybody has their own taste. Listen, and go to the right thing!'),
    after: V('Ngọt, nhạt, thêm nước: đúng ý từng người!', 'Sweet, plain, or with more water: all as they like it!'),
  })),
  l3s36b_say: stalls(counted(() => { turnB = 0; }, errands(beside(askFruit), {
    who: 'wukong', words: ['我', '要', '香蕉', '请', '加', '一点儿', '水', '一共', '十', '元'], whole: true, next: 'l3s36b_ink2',
    after: V('Mười tệ chẵn! Trái cây nằm gọn trong giỏ.', 'Ten yuan exactly! The fruit is in the bag.'), rounds: FRUIT_ASKS,
  }))),
  l3s36b_ink2: stalls(mend({
    who: 'tripitaka', words: ['糖', '加', '甜'], hide: true, next: 'l3s36b_pig',
    get only() { return { 糖: PARTS.糖, 甜: PARTS.甜 }; },
    holes: [
      { hz: '不要糖', at: 2, caption: V('đừng cho đường', 'no sugar'), line: '糖' },
      { hz: '请加水', at: 1, caption: V('cho thêm nước nhé', 'please add water'), line: '加' },
      { hz: '真甜', at: 1, caption: V('ngọt thật', 'so sweet'), line: '甜' },
    ],
    say: i => [V('Ghi lời dặn cho thợ làm bánh, từ trí nhớ! “Đừng cho đường”: 糖.', 'Write a note for whoever bakes the cake, from memory! “No sugar”: 糖.'), V('“Cho thêm nước nhé”: 加.', '“Please add water”: 加.'), V('“Ngọt thật”: 甜.', '“So sweet”: 甜.')][i],
    after: V('Lời dặn đã xong, và Bát Giới chưa kịp thêm gì vào!', 'The note is done, and Pigsy had no time to add anything!'),
  })),
  l3s36b_pig: stalls(readable(lies({
    words: ['一共', '新鲜', '甜', '加'], next: 'l3s36b_end',
    say: V('Lượt hai: Bát Giới bán trái cây. Khớp thì tới 对, không khớp thì tới 不对!', 'Second pass: Pigsy sells the fruit. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới bán được đúng một quả, cho chính mình.', 'Pigsy sold exactly one apple, to himself.'),
    rounds: [
      { line: lineOf('l3s36_sum'), honest: true, words: ['一共'], no: V('3 + 5 + 2 = 10: 一共十元 là đúng!', '3 + 5 + 2 = 10: 一共十元 is true!'), scene: () => show('cksum', 1.4, .1) },
      { line: lineOf('l3s36_fresh'), honest: false, words: ['新鲜'], no: V('Trái cây thâm nâu, ruồi bay vo ve: không 新鲜 chút nào!', 'Brown spots, and flies all round: not 新鲜 at all!'), scene: () => show('ckold', 1.4, .1) },
      { line: lineOf('l3s36_sweet'), honest: false, words: ['甜'], no: V('Cốc trà này không có đường: chẳng 甜 đâu!', 'There is no sugar in this tea: it is not 甜!'), scene: () => show('ckplain', 1.4, .1) },
      { line: lineOf('l3s36_add'), honest: true, words: ['加'], no: V('Bình đang rót thêm nước: 加一点儿水 là đúng!', 'The jug pours more water in: 加一点儿水 is true!'), scene: () => show('ckwater', 1.4, .1) },
    ],
  }))),
  l3s36b_end: stalls({
    who: 'wukong', read: true, apart: true, next: 'l3s36c_intro', watch: () => ROOM, card: () => wonCard(CAKE_B, g),
    enter: () => { show('ckbasket', -3, -3.7, .9); an(-.7, -2.7, { r: .2, mood: 'cheer' }); baker(1.6, -2.6, { r: -.3, mood: 'cheer' }); place(4.9, .6); tomorrow(...CAKE_B); sfx.win(); },
    say: V('Trái cây tươi đã gói xong. Còn cái bánh thì phải giữ lạnh! Nghỉ ở đây hay đi lấy bánh?', 'The fresh fruit is packed. But the cake has to stay cold! Rest here, or go and fetch it?'),
  }),
};

// ---- Chapter 36C: A cold parcel ------------------------------------------------------------------------------------------------------------
const COLD: Row = {
  noice: one(0, 'cknoice', 'Cốc nước này không có đá.', 'There is no ice in this water.'),
  cone: one(1, 'ckcone', 'Ba viên kem trên ốc quế: 冰激凌.', 'Three scoops on a cone: 冰激凌.', .95),
  cake: one(2, 'ckcake', 'Bánh kem có anh đào: 蛋糕.', 'A cream cake with cherries: 蛋糕.'),
  ice: one(3, 'ckice', 'Đá viên nhô lên khỏi cốc nước: 有冰.', 'Ice sticks out of the water: 有冰.'),
};
const COLD_CALLS: Call[] = [
  { need: 'ice', words: ['冰'], short: 'l3s36_ice', full: 'l3s36_ice_not', meant: V('水里有冰: trong nước có ĐÁ.', '水里有冰: there is ICE in the water.') },
  { need: 'cone', words: ['冰激凌'], short: 'l3s36_cone', full: 'l3s36_cone_not', meant: V('我想吃冰激凌: mình muốn ăn KEM.', '我想吃冰激凌: I want to eat ICE CREAM.') },
  { need: 'cake', words: ['蛋糕'], short: 'l3s36_cake', full: 'l3s36_cake_not', meant: V('今天有蛋糕: hôm nay có BÁNH KEM.', '今天有蛋糕: there is CAKE today.') },
];
const CHOICE: Row = {
  same: one(0, 'cksame', 'Hai cái bánh to xấp xỉ nhau: 大小差不多.', 'Two cakes of about the same size: 大小差不多.', .95),
  yum: one(1, 'ckyum', 'Ăn một miếng là nhảy cẫng lên: 好吃极了.', 'One bite, and somebody jumps for joy: 好吃极了.', .95),
  diff: one(2, 'ckdiff', 'Một cái to, một cái bé xíu: không 差不多.', 'One is big and one is tiny: not 差不多.', .95),
  kinds: one(3, 'ckkinds', 'Ba loại bánh và một dấu hỏi: 哪种.', 'Three kinds of cake and a question mark: 哪种.', .95),
};
const CHOICES = {
  kinds: V('Câu này là 你喜欢哪种: bạn thích LOẠI nào?', 'It says 你喜欢哪种: which KIND do you like?'), same: V('Câu này là 大小差不多: kích thước XẤP XỈ nhau.', 'It says 大小差不多: they are ABOUT THE SAME size.'), yum: V('Câu này là 好吃极了: ngon TUYỆT!', 'It says 好吃极了: EXTREMELY tasty!'),
};
const CHOICE_CALLS: Call[] = [
  { need: 'yum', words: ['极'], short: 'l3s36_yum', full: 'l3s36_yum_not', meant: CHOICES.yum },
  { need: 'kinds', words: ['种'], short: 'l3s36_kinds', full: 'l3s36_kinds_not', meant: CHOICES.kinds },
  { need: 'same', words: ['差不多'], short: 'l3s36_same', full: 'l3s36_same_not', meant: CHOICES.same },
];

/** Three cakes that look alike, and one order of two jin: the receipt that fits it says one kilogram. */
const receiptStep = (): Step => tryOut({
  next: 'l3s36c_pig', line: 'l3s36_equal', label: V('Tìm cái bánh đúng đơn', 'Find the cake that was ordered'),
  say: V('Ba cái bánh 差不多! Tờ đơn đầu tiên ghi 2斤. Giữ lại cái bánh có biên lai đúng bằng ngần ấy!', 'Three cakes, all 差不多! The first order says 2斤. Keep the cake whose receipt comes to just as much!'),
  after: V('Đúng cái bánh ấy! Chữ trên biên lai khác, mà sức nặng thì y như nhau.', 'That is the one! The words on the receipt are different, and the weight is the same.'),
  from: -.75, start: () => {}, lay: () => { show('ckca', -2.6, -.2, .95); show('ckcb', 0, -.2, .95); show('ckcc', 2.6, -.2, .95); show('ckorder', 0, -3.4, 1.1); baker(-4.4, -1.8, { r: .3 }); an(4.4, -1.8, { r: -.3, mood: 'wave' }); },
  trials: [
    { id: 'three', x: -2.6, z: 1.8, button: V('Giữ cái bánh này', 'Keep this cake'), right: () => false, act: () => V('Biên lai ghi 3斤: nặng hơn đơn hàng một cân ta. Bát Giới xin phần dư!', 'The receipt says 3斤: one jin more than the order. Pigsy asks for what is left over!') },
    { id: 'kilo', x: 0, z: 1.8, button: V('Giữ cái bánh này', 'Keep this cake'), right: () => true, act: () => null },
    { id: 'one', x: 2.6, z: 1.8, button: V('Giữ cái bánh này', 'Keep this cake'), right: () => false, act: () => V('Biên lai ghi 1斤: mới được nửa đơn hàng. Nhớ lại cái cân thăng bằng xem!', 'The receipt says 1斤: that is only half of the order. Remember the scale when it was level!') },
  ],
});

let turnC = 0;
const askCake = (): void => { baker(-3.5, .2, { r: .4, mood: turnC === 0 ? 'wave' : '' }); show((['ckkinds', 'cksame', 'ckyum'] as const)[turnC] ?? 'ckyum', 3.6, -.3, .75); };
const cakeAct = (_: string[], right: boolean): void => {
  clearCloth(); if (right) baker(-1.6, .3, { r: .4, mood: 'cheer' }); else put('pigsy', -1.5, .3, { r: .3, mood: 'angry' });
  show(right ? (['ckkinds', 'cksame', 'ckyum'] as const)[turnC] : (['cat', 'ckdiff', 'ckyuck'] as const)[turnC], 1.3, 0, .95); poof(right); if (right) turnC++;
};
const CAKE_ASKS: Errand[] = [
  { slots: [['你', '猫'], ['卖', '喜欢'], ['哪种', '哪儿']], want: ['你', '喜欢', '哪种'], about: ['你', '喜欢', '种'], line: lineOf('l3s36_kinds'), does: cakeAct,
    say: V('Hồng, nâu hay xanh? Hỏi An An: BẠN THÍCH LOẠI NÀO?', 'Pink, brown or green? Ask An: WHICH KIND DO YOU LIKE?'), said: V('Loại màu hồng, giống trong ảnh! Người bán bưng ra hai cái.', 'The pink kind, as in the photograph! And the baker brings out two.'),
    gag: got => told(got.join(''), `${{ 你: 'Bạn', 猫: 'Con mèo' }[got[0]]} ${{ 卖: 'bán', 喜欢: 'thích' }[got[1]]} ${{ 哪种: 'loại nào', 哪儿: 'chỗ nào' }[got[2]]}?`, `${{ 哪种: 'Which kind', 哪儿: 'Which place' }[got[2]]} ${{ 你: 'do you', 猫: 'does the cat' }[got[0]]} ${{ 卖: 'sell', 喜欢: 'like' }[got[1]]}?`, [
      V('Con mèo chọn luôn loại có cá. Hỏi An An thì dùng 你!', 'The cat picks the kind with fish. To ask An, use 你!'), V('An An lộn túi áo ra: có gì đâu mà bán! THÍCH là 喜欢.', 'An turns out both pockets: nothing to sell! To LIKE is 喜欢.'), V('An An chỉ ra ngoài cổng chợ. LOẠI nào là 哪种!', 'An points out of the market gate. Which KIND is 哪种!')], got, ['你', '喜欢', '哪种']) },
  { slots: [['这两个', '那个人'], ['颜色', '大小'], ['差不多', '不好看']], want: ['这两个', '大小', '差不多'], about: ['这', '大小', '差不多'], line: lineOf('l3s36_two_same'), does: cakeAct,
    say: V('Một cái phủ hồng, một cái phủ vàng, mà đặt cạnh nhau thì cao bằng nhau. Nói: HAI CÁI NÀY TO XẤP XỈ NHAU!', 'One is pink and one is yellow, but side by side they are just as tall. Say: THESE TWO ARE ABOUT THE SAME SIZE!'), said: V('Vậy phải nếm thử mới biết! An An xúc một miếng nhỏ.', 'So only a taste can tell! An takes a very small bite.'),
    gag: got => told(got.join(''), `${{ 大小: 'Kích thước', 颜色: 'Màu' }[got[1]]} của ${{ 这两个: 'hai cái này', 那个人: 'người kia' }[got[0]]} ${{ 差不多: 'xấp xỉ nhau', 不好看: 'không đẹp' }[got[2]]}.`, `The ${{ 大小: 'size', 颜色: 'colour' }[got[1]]} of ${{ 这两个: 'these two', 那个人: 'that person' }[got[0]]} is ${{ 差不多: 'about the same', 不好看: 'not pretty' }[got[2]]}.`, [
      V('Một ông khách quay lại, phật ý lắm. HAI CÁI NÀY là 这两个.', 'A customer turns round, rather hurt. THESE TWO is 这两个.'), V('Hồng với vàng mà bảo giống nhau? KÍCH THƯỚC là 大小!', 'Pink and yellow, the same? SIZE is 大小!'), V('Người bán rơm rớm nước mắt. XẤP XỈ là 差不多.', 'The baker is close to tears. ABOUT THE SAME is 差不多.')], got, ['这两个', '大小', '差不多']) },
  { slots: [['手机', '蛋糕'], ['好吃', '好看'], ['吗', '极了']], want: ['蛋糕', '好吃', '极了'], about: ['蛋糕', '好吃', '极'], line: lineOf('l3s36_cake_yum'), does: cakeAct,
    say: V('An An nếm một miếng rồi nhảy cẫng lên. Khen hộ cô bé: BÁNH KEM NGON TUYỆT!', 'An takes one bite and jumps for joy. Say it for her: THE CAKE IS DELICIOUS!'),
    gag: got => told(got.join(''), `${{ 手机: 'Điện thoại', 蛋糕: 'Bánh kem' }[got[0]]} ${{ 好吃: 'ngon', 好看: 'đẹp' }[got[1]]} ${{ 吗: 'không?', 极了: 'tuyệt!' }[got[2]]}`, `The ${{ 手机: 'phone', 蛋糕: 'cake' }[got[0]]}: ${{ 吗: 'is it', 极了: 'extremely' }[got[2]]} ${{ 好吃: 'tasty', 好看: 'pretty' }[got[1]]}${{ 吗: '?', 极了: '!' }[got[2]]}`, [
      V('Bát Giới cắn thử cái điện thoại: cứng quá! BÁNH KEM là 蛋糕.', 'Pigsy bites into the phone: much too hard! A CAKE is 蛋糕.'), V('Người bán đem bánh vào tủ kính cho mọi người ngắm. NGON là 好吃.', 'The baker puts it behind glass for all to see. TASTY is 好吃.'), V('Người bán hồi hộp chờ câu trả lời. TUYỆT, hết mức, là 极了!', 'The baker waits, very nervous, for the answer. As good AS CAN BE is 极了!')], got, ['蛋糕', '好吃', '极了']) },
];

const THREE: Record<string, Step> = {
  l3s36c_intro: stalls(halves(tell({
    who: 'villager', name: () => BAKER, line: () => 'l3s36_two_same', next: 'l3s36c_teach1', watch: ROOM,
    enter: () => { fresh(); show('cksame', -3, -3.7, .95); an(-.7, -2.6, { r: -.3, mood: 'wave' }); baker(1.6, -2.6, { r: -.3 }); place(4.9, .7); },
    text: () => V('Người bán mở tủ lạnh: có tới mấy cái bánh, to gần như nhau! Chỉ một cái là của vị khách vắng mặt. Trước hết phải tìm đá để giữ bánh khỏi chảy.', 'The baker opens the cold store: there are several cakes in it, and all are nearly the same size! Only one belongs to the missing guest. But first we need ice, or it will melt.'),
  }))),
  l3s36c_teach1: stalls(teach({
    who: 'sandy', next: 'l3s36c_signs1',
    list: [
      { ch: '蛋', word: '蛋糕', only: PARTS.蛋, say: V('疋 ở trên. Viết 虫 bên dưới: 蛋 trứng. Trứng đánh với bột thành BÁNH KEM!', '疋 is on top. Write 虫 below: 蛋, an egg. Beaten with flour it makes a CAKE!'), does: alone('ckcake') },
      { ch: '冰', word: '冰', say: V('冫 hai giọt đông cứng + 水 nước: ĐÁ!', '冫 two frozen drops + 水 water: ICE!'), does: alone('ckice') },
      { ch: '凌', word: '冰激凌', only: PARTS.凌, say: V('冫 giá lạnh ở bên trái, viết phần bên phải. 冰激凌 nghe như “ice cream”: KEM!', '冫, the cold, is on the left: write the right side. 冰激凌 sounds like its English name: ICE CREAM!'), does: alone('ckcone') },
    ],
    after: V('蛋糕 là bánh kem, 冰 là đá, 冰激凌 là kem.', '蛋糕 is a cake, 冰 ice, 冰激凌 ice cream.'),
  })),
  l3s36c_signs1: stalls(impostor({
    who: 'sandy', words: ['蛋糕', '冰', '冰激凌'], next: 'l3s36c_hear1',
    say: V('Hơi lạnh làm nhãn bong ra, dán lại lung tung. Nhãn nào sai?', 'The cold made the labels come off, and somebody mixed them up. Which one is wrong?'),
    after: V('Tủ lạnh gọn gàng rồi! Giờ nghe khách gọi món.', 'The cold store is tidy again! Now listen to the orders.'),
    rounds: [
      { said: V('Đúng! Cốc này không có đá. Thêm lượt nữa.', 'Right! There is no ice in this cup. Once more.'), stands: [
        { hz: '有冰', under: thing('cknoice', .9), lies: true, truth: '没有冰', words: ['冰'] },
        { hz: '冰激凌', under: thing('ckcone', .9), no: V('Ba viên kem trên ốc quế: 冰激凌 đúng rồi.', 'Three scoops on a cone: 冰激凌 is right.'), words: ['冰激凌'] },
        { hz: '蛋糕', under: thing('ckcake', .9), no: V('Bánh kem có anh đào: 蛋糕 đúng rồi.', 'A cream cake with cherries: 蛋糕 is right.'), words: ['蛋糕'] },
      ] },
      { said: V('Đúng! Đây là 蛋糕, không phải 冰激凌. Lượt cuối.', 'Right! This is a 蛋糕, not 冰激凌. Last one.'), stands: [
        { hz: '有冰', under: thing('ckice', .9), no: V('Đá viên nhô lên khỏi cốc: 有冰 đúng rồi.', 'Ice sticks out of the cup: 有冰 is right.'), words: ['冰'] },
        { hz: '西瓜', under: thing('ckmelon', .9), no: V('Quả dưa hấu: 西瓜 đúng rồi.', 'A watermelon: 西瓜 is right.'), words: ['蛋糕'] },
        { hz: '冰激凌', under: thing('ckcake', .9), lies: true, truth: '蛋糕', words: ['冰激凌', '蛋糕'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '蛋糕', under: thing('ckcake', .9), no: V('Bánh kem có anh đào: 蛋糕 đúng rồi.', 'A cream cake with cherries: 蛋糕 is right.'), words: ['蛋糕'] },
        { hz: '蛋糕', under: thing('ckcone', .9), lies: true, truth: '冰激凌', words: ['蛋糕', '冰激凌'] },
        { hz: '有冰', under: thing('ckice', .9), no: V('Đá viên nhô lên khỏi cốc: 有冰 đúng rồi.', 'Ice sticks out of the cup: 有冰 is right.'), words: ['冰'] },
      ] },
    ],
  })),
  l3s36c_hear1: stalls(hearFour({
    row: COLD, calls: COLD_CALLS, next: 'l3s36c_ink1', name: () => SOMEBODY, stand: () => {},
    label: V('Nghe rồi tìm đúng món', 'Listen and find it'), button: V('Món này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Món lạnh nào cũng có người gọi. Nghe rồi tới đúng món!', 'Somebody wants every cold thing here. Listen, and go to the right one!'),
    after: V('Đá, kem, bánh kem: không lẫn món nào!', 'Ice, ice cream and cake: not one mixed up!'),
  })),
  l3s36c_ink1: stalls(mend({
    who: 'tripitaka', words: ['蛋糕', '冰', '冰激凌'], trace: true, hide: true, next: 'l3s36c_teach2',
    get only() { return { 蛋: PARTS.蛋, 凌: PARTS.凌 }; },
    holes: [
      { hz: '有蛋糕', at: 1, caption: V('có bánh kem', 'there is cake'), line: '蛋糕' },
      { hz: '水里有冰', at: 3, caption: V('trong nước có đá', 'ice in the water'), line: '冰' },
      { hz: '冰激凌', at: 2, caption: V('kem', 'ice cream'), line: '冰激凌' },
    ],
    say: i => [V('Sương giá phủ trắng cả nhãn! “Có bánh kem”: 蛋.', 'Frost has covered the labels! “There is cake”: 蛋.'), V('“Trong nước có đá”: 冰.', '“Ice in the water”: 冰.'), V('“Kem”: 凌.', '“Ice cream”: 凌.')][i],
    after: V('Nhãn nào cũng đọc được. Giờ chọn bánh thôi!', 'Every label can be read. Now to choose the cake!'),
  })),
  l3s36c_teach2: stalls(teach({
    who: 'tripitaka', next: 'l3s36c_read',
    list: [
      { ch: '种', word: '种', only: PARTS.种, say: V('禾 cây lúa ở bên trái. Viết 中 bên cạnh: hạt giống nào ra LOẠI ấy!', '禾, grain, is on the left. Write 中 beside it: from each seed comes its own KIND!'), does: alone('ckkinds') },
      { ch: '多', word: '差不多', say: V('差 chênh + 不多 không nhiều: chênh chẳng bao nhiêu, XẤP XỈ!', '差 to differ + 不多 not much: ABOUT THE SAME!'), does: alone('cksame') },
      { ch: '极', word: '极', only: PARTS.极, say: V('木 cây ở bên trái. Viết 及 với tới bên cạnh: với tới tận ngọn, CỰC KỲ!', '木, a tree, is on the left. Write 及, to reach, beside it: up to the very top, EXTREMELY!'), does: alone('ckyum') },
    ],
    after: V('种 là loại, 差不多 là xấp xỉ, 极了 là hết mức.', '种 is a kind, 差不多 about the same, 极了 as much as can be.'),
  })),
  l3s36c_read: stalls(readTo({
    who: 'sandy', name: V('Sổ góp ý của khách', 'The guest book'), label: V('Đọc rồi tới đúng chỗ', 'Read and go there'), button: V('Chỗ này', 'This one'), words: ['种', '差不多', '极'], row: CHOICE, next: 'l3s36c_hear2',
    say: V('Khách viết vào sổ góp ý. Mỗi dòng nói về cảnh nào?', 'The customers have written in the guest book. Which picture does each line mean?'),
    after: V('Đọc hết sổ góp ý rồi! Khách vẫn còn đang bàn tán.', 'You read the whole guest book! And the customers are still talking.'),
    notices: [
      { line: 'l3s36_same', words: ['差不多'], need: 'same', meant: CHOICES.same, said: V('Đúng hai cái bánh bằng nhau! Dòng tiếp theo.', 'The two cakes of one size! Next line.') },
      { line: 'l3s36_yum', words: ['极'], need: 'yum', meant: CHOICES.yum, said: V('Đúng người nhảy cẫng lên! Còn một dòng.', 'The one who jumps for joy! One left.') },
      { line: 'l3s36_kinds', words: ['种'], need: 'kinds', meant: CHOICES.kinds, said: V('', '') },
    ],
  })),
  l3s36c_hear2: stalls(hearFour({
    row: CHOICE, calls: CHOICE_CALLS, next: 'l3s36c_say', name: () => SOMEBODY, stand: () => {},
    label: V('Nghe rồi tìm đúng cảnh', 'Listen and find the picture'), button: V('Cảnh này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Người chọn, người so, người khen. Nghe rồi tới đúng cảnh!', 'One chooses, one compares, one is full of praise. Listen, and go to the right picture!'),
    after: V('Bạn nghe ra hết! Giờ tới lượt mình chọn bánh.', 'You heard them all! Now it is our turn to choose.'),
  })),
  l3s36c_say: stalls(counted(() => { turnC = 0; }, errands(beside(askCake), {
    who: 'wukong', words: ['你', '喜欢', '哪', '种', '这', '两', '个', '大小', '差不多', '蛋糕', '好吃', '极', '了'], whole: true, next: 'l3s36c_ink2',
    after: V('Người bán đỏ mặt vì vui. Viết lời khen ấy lên hộp bánh nào!', 'The baker blushes with joy. Let us write that on the box!'), rounds: CAKE_ASKS,
  }))),
  l3s36c_ink2: stalls(mend({
    who: 'tripitaka', words: ['种', '差不多', '极'], hide: true, next: 'l3s36c_receipt',
    get only() { return { 种: PARTS.种, 极: PARTS.极, ...gaps({ 差: [6, 7, 8] }) }; },
    holes: [
      { hz: '哪种', at: 1, caption: V('loại nào', 'which kind'), line: '种' },
      { hz: '差不多', at: [0, 2], caption: V('xấp xỉ nhau', 'about the same'), line: '差不多' },
      { hz: '好吃极了', at: 2, caption: V('ngon tuyệt', 'delicious'), line: '极' },
    ],
    say: i => [V('Viết lên hộp bánh, từ trí nhớ! “Loại nào”: 种.', 'Write on the cake box, from memory! “Which kind”: 种.'), V('“Xấp xỉ nhau”: 差, rồi 多.', '“About the same”: 差, then 多.'), V('“Ngon tuyệt”: 极.', '“Delicious”: 极.')][i],
    after: V('Lời khen nằm gọn trên hộp. Giờ bỏ đúng cái bánh vào!', 'The praise is on the box. Now for the right cake!'),
  })),
  l3s36c_receipt: stalls(receiptStep()),
  l3s36c_pig: stalls(readable(lies({
    words: ['冰', '极', '差不多', '蛋糕'], next: 'l3s36c_film',
    say: V('Lượt hai: Bát Giới giao hàng đông lạnh. Khớp thì tới 对, không khớp thì tới 不对!', 'Second pass: Pigsy delivers the cold parcels. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới giao đủ hàng, trừ một cây kem đã “chảy mất”.', 'Pigsy delivers everything, but for one ice cream that has “melted”.'),
    rounds: [
      { line: lineOf('l3s36_ice'), honest: false, words: ['冰'], no: V('Cốc này chỉ có nước, chẳng có viên đá nào: không 有冰!', 'There is only water in this cup, and no ice at all: not 有冰!'), scene: () => show('cknoice', 1.4, .1) },
      { line: lineOf('l3s36_yum'), honest: true, words: ['极'], no: V('Ăn một miếng là nhảy cẫng lên: 好吃极了 là đúng!', 'One bite, and somebody jumps for joy: 好吃极了 is true!'), scene: () => show('ckyum', 1.4, .1) },
      { line: lineOf('l3s36_same'), honest: true, words: ['差不多'], no: V('Hai cái bánh cao gần bằng nhau: 大小差不多 là đúng!', 'The two cakes are nearly as tall: 大小差不多 is true!'), scene: () => show('cksame', 1.4, .1) },
      { line: lineOf('l3s36_cake'), honest: false, words: ['蛋糕'], no: V('Đây là 冰激凌, không phải 蛋糕!', 'This is 冰激凌, not 蛋糕!'), scene: () => show('ckcone', 1.4, .1) },
    ],
  }))),
  l3s36c_film: stalls(halves(tell({
    who: 'villager', name: () => BAKER, line: () => 'l3s36_cake_yum', next: 'l3s36c_end', watch: ROOM,
    enter: () => { hour(.8); show('cklid', 0, -3.9, 1.3); an(-2.6, -2.4, { r: .5 }); baker(2.6, -2.4, { r: -.5, mood: 'sad' }); place(4.9, .7); sfx.good(); },
    text: () => V('Người bán mở hộp bánh ra. Mặt trong nắp hộp dán một tấm rập của thợ may. Ai đó đã bị cắt gọn ra khỏi chính giữa, chỉ còn lại một đôi giày giấy.', 'The baker opens the cake box. Inside the lid is a tailor’s pattern. Somebody has been cut neatly out of the middle of it, and all that is left is two paper shoes.'),
  }))),
  l3s36c_end: stalls({
    who: 'wukong', read: true, apart: true, next: 'l3s37a_intro', watch: () => ROOM, card: () => wonCard(CAKE_C, g),
    buttons: () => [{ text: V('Chơi lại chặng này', 'Play this stage again'), key: 'N', press: () => to('l3s36a_intro') }],
    enter: () => { show('cklid', -3, -4, 1.05); an(-.7, -2.6, { r: -.2, mood: 'cheer' }); baker(1.6, -2.6, { r: -.4, mood: 'wave' }); place(4.9, .7); tomorrow(...CAKE_C); sfx.win(); later(.6, () => say(lineOf('l3s36_cake_yum'))); },
    say: V('Hộp bánh đã niêm phong. Nhưng ai đã bước ra khỏi tấm rập mà bỏ quên đôi giày? Mai mình đi tìm thợ may nhé!', 'The cake box is sealed. But who walked out of that pattern, and left the shoes behind? To be continued!'),
  }),
};

for (const [steps, from] of [[ONE, 'l3s36a_intro'], [TWO, 'l3s36b_intro'], [THREE, 'l3s36c_intro']] as const) onMeadow(steps, from, V('Cái bánh nửa ki-lô', 'A cake by the half kilo'));
