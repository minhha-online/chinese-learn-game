// A letter addressed to you (design/stage-103-plan.md): Stage 103, the last of Land 4 (HSK 4).
// Chapter 103A sets the footprint beside its boot, chapter 103B answers the last slip, which is addressed to the player, and chapter 103C writes the courier's report as a neighbour.
// The player may answer, ask for another visit or leave the slip waiting: none of the three is wrong, and what was sent, heard and received stays different to the end.
import { sfx, say } from '../audio';
import { tune } from '../config';
import { book, lineOf } from '../content/content';
import { planGate } from '../game/gate';
import { countLand, type LandCount } from '../game/land';
import type { Both } from '../game/types';
import { alike, ask, kindsFor, pool } from '../play/ask';
import { PARTS, wonCard } from '../play/cards';
import { mend } from '../play/mend';
import { order as errands, type Errand } from '../play/order';
import { RULES, T, V, addSteps, g, rng, save, solved, store, to, type Step, type Target } from '../play/play';
import { setRain, type WellKey } from '../world/lastwell';
import '../world/lastwell';
import { clearCloth, showScene, type Guest, type Thing } from '../world/picnic';
import { burst, clearProps } from '../world/scene';
import { fresh, impostor, lies, poof, show, teach } from './feast';
import { counted, readTo, told } from './journey';
import { finishing, type Scene } from './land3stage39';
import { filling, type Spot, type Told } from './land3stage47';
import { beside, readable } from './lost';
import { hour, later, onMeadow, place, put, tell, tomorrow } from './picnic';
import { halves } from './school';
import { ROOM, shine } from './shop';
import { FOUR, hearFour, type Call, type Row } from './stop';

/** The new words of the three chapters (17 HSK 4 entries). */
export const HOME_A = ['最终', '永远', '本来', '成为', '从此', '从来', '答应'];
export const HOME_B = ['今后', '顺利', '随便', '一切', '真正', '之', '值得'];
export const HOME_C = ['重视', '总结', '作为'];

const XIAOMAN = V('Tiểu Mãn', 'Xiaoman'), COURIER = V('Người đưa thư', 'The courier');

/** A picture or a thing of the well (world/lastwell.ts), named for the stage. */
const p = (k: WellKey): Thing => `s103_${k}` as string as Thing;
/** At the well: in the evening, and in the morning after the rain. */
const at = (light: number) => (s: Step): Step => { const { enter } = s; return Object.assign(s, { enter: () => { showScene('s103_well'); setRain(false); hour(light); enter?.(); } }); };
const evening = at(-.12), morning = at(.35);
/** Somebody else than the one who stands there is heard. */
const heard = (who: Both, s: Step): Step => Object.assign(s, { name: () => who });
type Put = (x: number, z: number, more?: Partial<Guest>) => void;
const girl: Put = (x, z, more = {}) => put('likeness', x, z, more), an: Put = (x, z, more = {}) => put('an', x, z, more), courier: Put = (x, z, more = {}) => put('courier', x, z, more);
const it: Put = (x, z, more = {}) => put('eater', x, z, { wears: 'new', ...more });
/** Shows one thing alone while a character is taught. */
const alone = (what: WellKey, size = 1.05) => (): void => { clearCloth(); show(p(what), 0, -2, size); shine(); };
/** What a chapter's orders do: Xiaoman is glad when it is right, and the print walks the wrong way when it is not. */
const acts = (turn: () => number, good: readonly WellKey[], bad: WellKey) => (right: boolean): void => {
  clearCloth(); if (right) girl(-1.6, .3, { r: .4, mood: 'cheer' }); else an(-1.5, .3, { r: .3, mood: 'sad' });
  show(p(right ? good[turn()] : bad), 1.2, 0, .9); poof(right);
};
const FROM = [-4.2, -1.4, 1.4, 4.2];
/** One of four pictures in a row. */
const one = (i: number, what: WellKey, vi: string, en: string): Row[string] => ({ x: FROM[i], put: x => show(p(what), x, .1, .9), is: V(vi, en) });
/** A jar with a question mark stands among the things to listen for: nobody speaks of it. */
const spare = (i: number): Row[string] => ({ x: FROM[i], put: x => show('bmspare', x, .1, .9), is: V('Cái lọ có dấu hỏi. Không ai nhắc tới nó.', 'A jar with a question mark. Nobody spoke of it.') });
const FIND = V('Nghe rồi tìm đúng hình', 'Listen and find the picture'), THIS = V('Hình này', 'This one'), MORE = V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.');
const GO = V('Đọc rồi tới đúng hình', 'Read and go there'), HERE = V('Đặt ở đây', 'Put it here'), HOLE = V('Chữ nào còn thiếu?', 'Which word is missing?'), CHOOSE = V('Chọn chữ còn thiếu!', 'Choose the missing word!');
const GOLD = [0xffc23a, 0xfff1cf, 0xff8a2a];

/** A step that asks for no word, so it counts for none: three boards, and only one is true. */
const chosen = (o: Pick<Step, 'label' | 'next' | 'say' | 'after'> & { line: string; then: string; who: Both; button: Both; /** What the answer is matched against: it stays on show behind the boards. */ clue?: WellKey; boards: readonly { k: string; what: WellKey; no?: Both }[] }): Step => ({
  who: 'villager', name: () => o.who, label: o.label, next: o.next, apart: true, watch: () => o.clue ? { ...FOUR, y: 2.1, d: 11, tall: { y: 1.3, d: 14.6 } } : FOUR, say: o.say, after: o.after,
  get line() { return lineOf(o.line); },
  enter: () => { clearCloth(); clearProps(); if (o.clue) show(p(o.clue), 0, -3.6, 2.15); o.boards.forEach((b, i) => show(p(b.what), (i - 1) * 2.8, -.7, o.clue ? 1.12 : .92)); place(2.8, 4.8); },
  go: (): Target[] => o.boards.map(({ k, what, no }, i): Target => ({ x: (i - 1) * 2.8, z: 1.1, reach: 1.3, y: 3.4, id: k, button: o.button, ...no ? { no }
    : { act: () => { clearCloth(); show(p(what), 0, -1.9, 1.1); girl(-3.4, -1.3, { r: .4, mood: 'cheer' }); burst(0, 2, -1.2, 34, GOLD); solved(lineOf(o.then)); } } })),
});

// ---- Chapter 103A: The promise ----------------------------------------------------------------------------------------------------------------
const FOUR_A: Row = {
  agree: one(0, 'agree', 'Hai người bàn mãi rồi cùng đánh dấu: 最终同意.', 'Two talk it over and tick the sheet together: 最终同意.'),
  keep: one(1, 'keep', 'Tấm ảnh trong khung và những trái tim: 永远记得.', 'A photo in a frame, and hearts: 永远记得.'),
  shower: one(2, 'shower', 'Đang đi thì mây đổ mưa: 本来想去.', 'On the way, a cloud bursts: 本来想去.'),
  grown: one(3, 'grown', 'Cô bé lớn lên mặc áo trắng bác sĩ: 成为一名医生.', 'A little girl grows up into a white coat: 成为一名医生.'),
};
const LINE_A = {
  final: V('经过讨论，我们最终同意了这个计划: CUỐI CÙNG cũng đồng ý.', '经过讨论，我们最终同意了这个计划: we agreed IN THE END.'),
  forever: V('我会永远记得这段美好的日子: nhớ MÃI MÃI.', '我会永远记得这段美好的日子: I will remember FOREVER.'),
  original: V('我本来想去，可是突然下雨了: VỐN định đi.', '我本来想去，可是突然下雨了: I MEANT to go AT FIRST.'),
  become: V('她长大后想成为一名医生: muốn TRỞ THÀNH bác sĩ.', '她长大后想成为一名医生: wants TO BECOME a doctor.'),
  since: V('从此以后，他每天早上都去跑步: TỪ ĐÓ về sau.', '从此以后，他每天早上都去跑步: FROM THEN ON.'),
  never: V('我从来没有去过北京: TRƯỚC NAY chưa từng.', '我从来没有去过北京: I have NEVER been.'),
  promised: V('他已经答应明天帮我搬家了: đã NHẬN LỜI.', '他已经答应明天帮我搬家了: he has AGREED.'),
};
const CALLS_A: Call[] = [
  { need: 'shower', words: ['本来'], short: 'rv_s103_original', full: 'rv_s103_original_not', meant: LINE_A.original },
  { need: 'agree', words: ['最终'], short: 'rv_s103_final', full: 'rv_s103_final_not', meant: LINE_A.final },
  { need: 'grown', words: ['成为'], short: 'rv_s103_become', full: 'rv_s103_become_not', meant: LINE_A.become },
  { need: 'keep', words: ['永远'], short: 'rv_s103_forever', full: 'rv_s103_forever_not', meant: LINE_A.forever },
];
const DAYS: Row = {
  mornings: one(0, 'mornings', 'Mặt trời lên, người chạy bộ, lịch đánh dấu ngày nào cũng có: 从此每天跑步.', 'Sunrise, a runner and a calendar ticked every day: 从此每天跑步.'),
  faraway: one(1, 'faraway', 'Thành phố xa mà đường bị gạch: 从来没有去过.', 'A far city and the way to it crossed out: 从来没有去过.'),
  spare: spare(2),
  boxes: one(3, 'boxes', 'Hai người bắt tay bên những thùng đồ: 答应帮我搬家.', 'A handshake beside the boxes: 答应帮我搬家.'),
};
const DAYS_CALLS: Call[] = [
  { need: 'boxes', words: ['答应'], short: 'rv_s103_promised', full: 'rv_s103_promised_not', meant: LINE_A.promised },
  { need: 'mornings', words: ['从此'], short: 'rv_s103_since', full: 'rv_s103_since_not', meant: LINE_A.since },
  { need: 'faraway', words: ['从来'], short: 'rv_s103_never', full: 'rv_s103_never_not', meant: LINE_A.never },
];

let turnA = 0;
const askA = (): void => { girl(-3.6, .2, { r: .4, mood: turnA === 0 ? 'wave' : '' }); show(p('print'), 3.6, -.3, .7); };
const doA = acts(() => turnA, ['roadecho', 'roadhome', 'roadlisten'], 'backfoot');
const actA = (_: string[], right: boolean): void => { doA(right); if (right) turnA++; };
const ASKS_A: Errand[] = [
  { slots: [['这条路', '这只鸭'], ['本来', '明天'], ['送回声', '送饺子']], want: ['这条路', '本来', '送回声'], about: ['路', '本来', '送'], line: lineOf('rv_s103_road'), does: actA,
    say: V('Kể lại con đường theo đúng thứ tự. Trước hết: CON ĐƯỜNG NÀY VỐN CHỈ CHUYỂN TIẾNG VỌNG.', 'Tell the road in the right order. First: THIS ROAD USED TO CARRY ECHOES.'), said: V('Đúng! Đó là ngày xưa. Giờ nó đã thành gì?', 'Right! That is the old road. Now what has it become?'),
    gag: got => told(got.join(''), `${{ 这条路: 'Con đường này', 这只鸭: 'Con vịt này' }[got[0]]} ${{ 本来: 'vốn', 明天: 'ngày mai' }[got[1]]} ${{ 送回声: 'chuyển tiếng vọng', 送饺子: 'chuyển bánh chẻo' }[got[2]]}.`, `${{ 这条路: 'This road', 这只鸭: 'This duck' }[got[0]]} ${{ 本来: 'originally', 明天: 'tomorrow' }[got[1]]} ${{ 送回声: 'carried echoes', 送饺子: 'carried dumplings' }[got[2]]}.`, [
      V('Dấu chân đi giật lùi. CON ĐƯỜNG NÀY là 这条路.', 'The footprint walks backwards. THIS ROAD is 这条路.'), V('Dấu chân quay gót. VỐN là 本来.', 'The footprint turns on its heel. ORIGINALLY is 本来.'), V('Dấu chân lùi về đĩa bánh. TIẾNG VỌNG là 回声.', 'The footprint backs away to a plate. ECHOES are 回声.')], got, ['这条路', '本来', '送回声']) },
  { slots: [['最终', '最怕'], ['它', '鞋子'], ['成为回家的路', '变成一碗汤']], want: ['最终', '它', '成为回家的路'], about: ['最终', '它', '成为'], line: lineOf('rv_s103_became'), does: actA,
    say: V('Giờ nói điều nó đã trở thành: CUỐI CÙNG NÓ TRỞ THÀNH ĐƯỜNG VỀ NHÀ.', 'Now say what it became: IN THE END IT BECAME THE WAY HOME.'), said: V('Đúng! Đàn cá soi đường về. Còn lời hứa của Tiểu Mãn.', 'Right! The fish light the way home. Xiaoman’s promise is left.'),
    gag: got => told(got.join(''), `${{ 最终: 'Cuối cùng', 最怕: 'Sợ nhất' }[got[0]]} ${{ 它: 'nó', 鞋子: 'đôi giày' }[got[1]]} ${{ 成为回家的路: 'trở thành đường về nhà', 变成一碗汤: 'biến thành bát canh' }[got[2]]}.`, `${{ 最终: 'In the end', 最怕: 'Most of all, fears' }[got[0]]} ${{ 它: 'it', 鞋子: 'the shoe' }[got[1]]} ${{ 成为回家的路: 'became the way home', 变成一碗汤: 'turned into a bowl of soup' }[got[2]]}.`, [
      V('Dấu chân run rẩy đi lùi. CUỐI CÙNG là 最终.', 'The footprint trembles and backs away. IN THE END is 最终.'), V('Một chiếc giày tự bỏ đi. NÓ là 它.', 'A shoe walks off by itself. IT is 它.'), V('Con đường ngửi mùi canh rồi quay đầu. ĐƯỜNG VỀ NHÀ là 回家的路.', 'The road smells soup and turns back. THE WAY HOME is 回家的路.')], got, ['最终', '它', '成为回家的路']) },
  { slots: [['我答应', '我忘记'], ['从此', '从前'], ['认真听', '乱说话']], want: ['我答应', '从此', '认真听'], about: ['答应', '从此', '听'], line: lineOf('rv_s103_listen'), does: actA,
    say: V('Tiểu Mãn muốn hứa. Nói: MÌNH HỨA TỪ NAY SẼ LẮNG NGHE THẬT KỸ.', 'Xiaoman wants to make a promise. Say: I PROMISE FROM NOW ON TO LISTEN CAREFULLY.'),
    gag: got => told(got.join(''), `Mình ${{ 我答应: 'hứa', 我忘记: 'quên' }[got[0]]} ${{ 从此: 'từ nay', 从前: 'ngày xưa' }[got[1]]} ${{ 认真听: 'nghe thật kỹ', 乱说话: 'nói lung tung' }[got[2]]}.`, `I ${{ 我答应: 'promise', 我忘记: 'forget' }[got[0]]} ${{ 从此: 'from now on', 从前: 'long ago' }[got[1]]} to ${{ 认真听: 'listen carefully', 乱说话: 'talk nonsense' }[got[2]]}.`, [
      V('Dấu chân quên đường đi. HỨA là 答应.', 'The footprint forgets the way. To PROMISE is 答应.'), V('Dấu chân lùi về ngày xưa. TỪ NAY là 从此.', 'The footprint backs into the past. FROM NOW ON is 从此.'), V('Cả bờ sông bịt tai. NGHE KỸ là 认真听.', 'Both banks cover their ears. To LISTEN is 认真听.')], got, ['我答应', '从此', '认真听']) },
];

const ONE: Record<string, Step> = {
  rv_s103a_intro: evening(halves(tell({
    who: 'villager', name: () => XIAOMAN, line: () => 'rv_s103_print', next: 'rv_s103a_teach1', watch: ROOM,
    enter: () => { fresh(); show(p('lanterns'), -4.1, -3.2, .9); girl(-1.8, -2.5, { r: .2, mood: 'wave' }); an(0, -2.7, { r: -.1 }); it(1.8, -2.5, { r: -.3 }); show(p('print'), 4.1, -3.2, .9); place(4.9, .7); },
    text: () => V('Đèn nào được trả lời cũng thả một con cá xuống nước. Đàn cá bơi về giếng làng, nơi vẫn còn một dấu chân ướt từ ngày đầu.', 'Every answered lantern casts a fish on the water. The line of fish swims back to the well, where a wet footprint has waited since the first day.'),
  }))),
  rv_s103a_teach1: evening(teach({
    who: 'sandy', next: 'rv_s103a_signs',
    list: [
      { ch: '终', word: '最终', say: V('糸 và 冬, mùa đông cuối năm: 终, KẾT THÚC. 最 nhất + 终: CUỐI CÙNG!', '糸 and 冬, winter at the year’s end, make 终, the END. 最, most, + 终: in the END!'), does: alone('agree') },
      { ch: '永', word: '永远', say: V('永: dòng sông chảy dài mãi. 永 + 远 xa: MÃI MÃI!', '永 is a river that runs on. 永 + 远, far: FOREVER!'), does: alone('keep') },
      { ch: '本', word: '本来', say: V('本: cây 木 gạch ở gốc. Gốc rễ, lúc đầu: VỐN!', '本 is a tree 木 marked at the root. At the start: ORIGINALLY!'), does: alone('shower') },
      { ch: '为', word: '成为', say: V('为: làm. 成 xong + 为: TRỞ THÀNH!', '为 is to do, to be. 成, done, + 为: to BECOME!'), does: alone('grown') },
    ],
    after: V('最终 là tới cuối, 本来 là lúc đầu.', '最终 is how it ends, and 本来 is how it began.'),
  })),
  rv_s103a_signs: evening(impostor({
    who: 'sandy', words: HOME_A.slice(0, 4), next: 'rv_s103a_hear1',
    say: V('Gió tráo nhãn trên mấy tấm hình, mỗi lượt có một nhãn sai. Cái nào?', 'The wind has swapped the tags on the pictures, and each time one is wrong. Which one?'),
    after: V('Nhãn đúng cả rồi. Giờ nghe Tiểu Mãn đọc!', 'Every tag is right. Now listen to Xiaoman!'),
    rounds: [
      { said: V('Đúng! Bác sĩ lớn lên là 成为. Thêm lượt nữa.', 'Right! Growing into a doctor is 成为. Once more.'), stands: [
        { hz: '最终', under: (x, z) => show(p('agree'), x, z, .9), no: V('Bàn xong rồi đồng ý: 最终 đúng rồi.', 'Agreed after talking: 最终 is right.'), words: ['最终'] },
        { hz: '永远', under: (x, z) => show(p('grown'), x, z, .9), lies: true, truth: '成为', words: ['永远', '成为'] },
        { hz: '本来', under: (x, z) => show(p('shower'), x, z, .9), no: V('Định đi mà trời đổ mưa: 本来 đúng rồi.', 'A plan, then rain: 本来 is right.'), words: ['本来'] },
      ] },
      { said: V('Đúng! Tấm ảnh được giữ mãi là 永远. Lượt cuối.', 'Right! A photo kept for good is 永远. Last one.'), stands: [
        { hz: '本来', under: (x, z) => show(p('keep'), x, z, .9), lies: true, truth: '永远', words: ['本来', '永远'] },
        { hz: '成为', under: (x, z) => show(p('grown'), x, z, .9), no: V('Lớn lên làm bác sĩ: 成为 đúng rồi.', 'Grown into a doctor: 成为 is right.'), words: ['成为'] },
        { hz: '最终', under: (x, z) => show(p('agree'), x, z, .9), no: V('Cuối cùng đồng ý: 最终 đúng rồi.', 'Agreed at last: 最终 is right.'), words: ['最终'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '永远', under: (x, z) => show(p('keep'), x, z, .9), no: V('Nhớ mãi: 永远 đúng rồi.', 'Remembered for good: 永远 is right.'), words: ['永远'] },
        { hz: '最终', under: (x, z) => show(p('shower'), x, z, .9), lies: true, truth: '本来', words: ['最终', '本来'] },
        { hz: '成为', under: (x, z) => show(p('grown'), x, z, .9), no: V('Trở thành bác sĩ: 成为 đúng rồi.', 'Becoming a doctor: 成为 is right.'), words: ['成为'] },
      ] },
    ],
  })),
  rv_s103a_hear1: evening(heard(XIAOMAN, hearFour({
    row: FOUR_A, calls: CALLS_A, next: 'rv_s103a_ink1', name: () => XIAOMAN, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Tiểu Mãn đọc bốn câu về con đường. Nghe từng câu rồi tới đúng hình!', 'Xiaoman reads four lines about the road. Listen to each, and go to the right picture!'),
    after: V('Cuối cùng, mãi mãi, vốn dĩ, trở thành: nghe là rõ!', 'In the end, forever, at first and become: all clear by ear!'),
  }))),
  rv_s103a_ink1: evening(mend({
    who: 'tripitaka', words: HOME_A.slice(0, 4), trace: true, hide: true, next: 'rv_s103a_teach2',
    holes: [
      { hz: '最终', at: 1, caption: V('cuối cùng', 'in the end'), line: '最终' },
      { hz: '永远', at: 0, caption: V('mãi mãi', 'forever'), line: '永远' },
      { hz: '本来', at: 0, caption: V('vốn dĩ', 'originally'), line: '本来' },
      { hz: '成为', at: 1, caption: V('trở thành', 'to become'), line: '成为' },
    ],
    say: i => [V('Nước giếng làm nhòe mất chữ! “CUỐI CÙNG”: chữ cuối, 终.', 'The water has washed words away! “IN THE END”: the last character, 终.'), V('“MÃI MÃI”: chữ đầu, 永.', '“FOREVER”: the first character, 永.'), V('“VỐN DĨ”: chữ đầu, 本.', '“ORIGINALLY”: the first character, 本.'), V('“TRỞ THÀNH”: chữ cuối, 为.', '“TO BECOME”: the last character, 为.')][i],
    after: V('Con đường đọc được rồi. Còn lời hứa nữa!', 'The road can be read. Now for the promise!'),
  })),
  rv_s103a_teach2: evening(teach({
    who: 'tripitaka', next: 'rv_s103a_read',
    list: [
      { ch: '从', word: '从此', say: V('从: người theo người. 从 + 此 đây: TỪ ĐÂY về sau!', '从 is one person following another. 从 + 此, this: FROM HERE ON!'), does: alone('mornings') },
      { ch: '来', word: '从来', say: V('来: đến. 从 + 来: từ trước ĐẾN NAY!', '来 is to come. 从 + 来: from before UP TO NOW!'), does: alone('faraway') },
      { ch: '应', word: '答应', say: V('应: đáp lại. 答 trả lời + 应: NHẬN LỜI!', '应 is to respond. 答, to answer, + 应: to AGREE!'), does: alone('boxes') },
    ],
    after: V('从此 nhìn về sau, 从来 nhìn về trước, 答应 là lời hứa.', '从此 looks ahead, 从来 looks back, and 答应 gives a promise.'),
  })),
  rv_s103a_read: evening(readTo({
    who: 'sandy', name: V('Ba mẩu giấy bên giếng', 'Three slips by the well'), label: GO, button: HERE, words: ['从此', '从来', '答应'], row: DAYS, next: 'rv_s103a_hear2',
    say: V('Ba mẩu giấy trôi lên từ giếng. Đọc từng mẩu: nó đi với hình nào?', 'Three slips float up from the well. Read each one: which picture does it go with?'),
    after: V('Mẩu nào về đúng chỗ nấy!', 'Every slip is where it belongs!'),
    notices: [
      { line: 'rv_s103_never', words: ['从来'], need: 'faraway', meant: LINE_A.never, said: V('Đúng: chưa từng đi! Mẩu tiếp theo.', 'Right: never been! Next slip.') },
      { line: 'rv_s103_promised', words: ['答应'], need: 'boxes', meant: LINE_A.promised, said: V('Đúng: đã nhận lời giúp! Còn một mẩu.', 'Right: a promise to help! One left.') },
      { line: 'rv_s103_since', words: ['从此'], need: 'mornings', meant: LINE_A.since, said: V('', '') },
    ],
  })),
  rv_s103a_hear2: evening(heard(XIAOMAN, hearFour({
    row: DAYS, calls: DAYS_CALLS, next: 'rv_s103a_say', name: () => XIAOMAN, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Giờ không nhìn chữ nữa. Nghe Tiểu Mãn đọc rồi tới đúng hình!', 'No text this time. Listen to Xiaoman, and go to the right picture!'),
    after: V('Từ đó, chưa từng, nhận lời: nghe là phân biệt!', 'From then on, never and agreed: you can hear them apart!'),
  }))),
  rv_s103a_say: evening(counted(() => { turnA = 0; }, errands(beside(askA), {
    who: 'wukong', words: ['路', '本来', '送', '最终', '它', '成为', '答应', '从此', '听'], whole: true, next: 'rv_s103a_ink2',
    after: V('Ngày xưa, bây giờ, lời hứa: dấu chân đi đúng hướng.', 'The old road, the new one and the promise: the footprint walks the right way.'), rounds: ASKS_A,
  }))),
  rv_s103a_ink2: evening(mend({
    who: 'tripitaka', words: ['从此', '从来', '答应', '本来'], hide: true, next: 'rv_s103a_print',
    holes: [
      { hz: '从此', at: 0, caption: V('từ đó về sau', 'from then on'), line: '从此' },
      { hz: '从来', at: 1, caption: V('xưa nay', 'ever, at all times'), line: '从来' },
      { hz: '答应', at: 1, caption: V('nhận lời', 'to agree'), line: '答应' },
      { hz: '本来', at: 0, caption: V('vốn dĩ', 'originally'), line: '本来' },
    ],
    say: i => [V('Chép lại từ trí nhớ! “TỪ ĐÓ”: chữ đầu, 从.', 'Copy it from memory! “FROM THEN ON”: the first character, 从.'), V('“XƯA NAY”: chữ cuối, 来.', '“EVER”: the last character, 来.'), V('“NHẬN LỜI”: chữ cuối, 应.', '“TO AGREE”: the last character, 应.'), V('“VỐN DĨ”: chữ đầu, 本.', '“ORIGINALLY”: the first character, 本.')][i],
    after: V('Lời hứa đã viết xong. Vẫn còn dấu chân kia!', 'The promise is written. There is still that footprint!'),
  })),
  rv_s103a_print: evening(chosen({
    who: XIAOMAN, label: V('Đế giày nào khớp dấu chân?', 'Which sole fits the print?'), next: 'rv_s103a_pig', line: 'rv_s103_print', then: 'rv_s103_mine', clue: 'print', button: V('Đặt đế giày này', 'Set this sole down'),
    say: V('Dấu chân ướt có một chỗ trống. Nhìn hình dạng của nó: đế giày nào đặt vào vừa khít?', 'The wet print has a gap in it. Look at its shape: which sole fits it exactly?'),
    after: V('Con cá trên đế giày lấp đúng chỗ trống: dấu chân là của Tiểu Mãn!', 'The little fish on the sole fills the gap: the print is Xiaoman’s!'),
    boards: [
      { k: 'leaf', what: 'soleleaf', no: V('Đế này in chiếc lá, không khớp chỗ trống. Chỗ trống có đuôi kìa!', 'This sole has a leaf, and it does not match the gap. The gap has a tail!') },
      { k: 'fish', what: 'solefish' },
      { k: 'paw', what: 'solepaw', no: V('Đế này in dấu chân thú, không khớp chỗ trống. Chỗ trống có đuôi kìa!', 'This sole has a paw, and it does not match the gap. The gap has a tail!') },
    ],
  })),
  rv_s103a_pig: evening(readable(lies({
    words: ['永远', '本来', '成为', '从来'], next: 'rv_s103a_end',
    say: V('Bát Giới đọc chú thích dưới từng hình. Khớp thì tới 对, không khớp thì tới 不对!', 'Pigsy reads out the note under each picture. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới bảo hắn vốn định đi ngủ, cuối cùng lại đi ăn.', 'Pigsy says he meant to go to bed at first, and in the end went to eat.'),
    rounds: [
      { line: lineOf('rv_s103_forever'), honest: false, words: ['永远'], no: V('Đây là thành phố xa mà chưa đi được, đâu có ảnh kỷ niệm nào!', 'That is a far city not yet visited, and there is no keepsake photo!'), scene: () => show(p('faraway'), 1.4, .1, .95) },
      { line: lineOf('rv_s103_original'), honest: true, words: ['本来'], no: V('Định đi mà trời đổ mưa: 本来想去 nói đúng!', 'A plan to go, then rain: 本来想去 is true!'), scene: () => show(p('shower'), 1.4, .1, .95) },
      { line: lineOf('rv_s103_become'), honest: true, words: ['成为'], no: V('Cô bé lớn lên mặc áo bác sĩ: 成为一名医生 nói đúng!', 'A girl grown into a doctor’s coat: 成为一名医生 is true!'), scene: () => show(p('grown'), 1.4, .1, .95) },
      { line: lineOf('rv_s103_never'), honest: false, words: ['从来'], no: V('Đây là người đi chạy mỗi sáng, đâu phải chuyện chưa từng đi!', 'That is somebody running every morning, and nothing about never going!'), scene: () => show(p('mornings'), 1.4, .1, .95) },
    ],
  }))),
  rv_s103a_end: evening({
    who: 'wukong', read: true, apart: true, next: 'rv_s103b_intro', watch: () => ROOM, card: () => wonCard(HOME_A, g),
    enter: () => { show(p('bootfit'), -4.1, -3.2, .9); girl(-1.8, -2.5, { r: .2, mood: 'cheer' }); an(0, -2.7, { mood: 'cheer' }); it(1.8, -2.5, { r: -.2, mood: 'cheer' }); place(4.9, .6); tomorrow(...HOME_A); sfx.win(); later(.6, () => say(lineOf('rv_s103_mine'))); },
    say: V('这是我的脚印: dấu chân là của Tiểu Mãn, khớp từng chút. Nhưng còn một tờ phiếu chưa ai xác nhận. Nghỉ ở đây hay đi tiếp?', '这是我的脚印: the print is Xiaoman’s, to the last line. But one slip is still unconfirmed. Rest here, or go on?'),
  }),
};

// ---- Chapter 103B: The last receipt -----------------------------------------------------------------------------------------------------------
const FOUR_B: Row = {
  study: one(0, 'study', 'Người bên bàn sách, cột cao dần: 今后更加努力.', 'Somebody at the books, and rising bars: 今后更加努力.'),
  voyage: one(1, 'voyage', 'Vẫy chào người lên đường: 祝你工作顺利.', 'A wave to somebody setting off: 祝你工作顺利.'),
  sit: one(2, 'sit', 'Ba chiếc ghế trống chỗ nào cũng được: 大家随便坐.', 'Seats for everybody, wherever they like: 大家随便坐.'),
  allwell: one(3, 'allwell', 'Nhà nào cũng có dấu tích: 一切都很顺利.', 'Every house is ticked: 一切都很顺利.'),
};
const LINE_B = {
  future: V('我今后一定会更加努力学习: TỪ NAY VỀ SAU.', '我今后一定会更加努力学习: FROM NOW ON.'),
  smooth: V('祝你一路平安，工作顺利: chúc SUÔN SẺ.', '祝你一路平安，工作顺利: may it go SMOOTHLY.'),
  casual: V('大家随便坐，别客气: cứ ngồi TỰ NHIÊN.', '大家随便坐，别客气: sit AS YOU LIKE.'),
  everything: V('别担心，这里的一切都很顺利: MỌI THỨ đều ổn.', '别担心，这里的一切都很顺利: EVERYTHING is fine.'),
  real: V('她是我真正的朋友: bạn THẬT SỰ.', '她是我真正的朋友: a TRUE friend.'),
  among: V('这是我最喜欢的电影之一: một TRONG NHỮNG.', '这是我最喜欢的电影之一: one OF my favourites.'),
  worth: V('这部电影很值得一看: ĐÁNG xem.', '这部电影很值得一看: WORTH seeing.'),
};
const CALLS_B: Call[] = [
  { need: 'sit', words: ['随便'], short: 'rv_s103_casual', full: 'rv_s103_casual_not', meant: LINE_B.casual },
  { need: 'study', words: ['今后'], short: 'rv_s103_future', full: 'rv_s103_future_not', meant: LINE_B.future },
  { need: 'allwell', words: ['一切'], short: 'rv_s103_everything', full: 'rv_s103_everything_not', meant: LINE_B.everything },
  { need: 'voyage', words: ['顺利'], short: 'rv_s103_smooth', full: 'rv_s103_smooth_not', meant: LINE_B.smooth },
];
const FRIENDS: Row = {
  friend: one(0, 'friend', 'Hai người nắm tay, có trái tim: 真正的朋友.', 'Two hold hands under a heart: 真正的朋友.'),
  films: one(1, 'films', 'Bốn tấm ảnh trên màn, một trái tim cho một tấm: 电影之一.', 'Four pictures on a screen and a heart for one: 电影之一.'),
  spare: spare(2),
  ticket: one(3, 'ticket', 'Màn chiếu và bốn ngôi sao: 值得一看.', 'A screen with four stars: 值得一看.'),
};
const FRIENDS_CALLS: Call[] = [
  { need: 'ticket', words: ['值得'], short: 'rv_s103_worth', full: 'rv_s103_worth_not', meant: LINE_B.worth },
  { need: 'friend', words: ['真正'], short: 'rv_s103_real', full: 'rv_s103_real_not', meant: LINE_B.real },
  { need: 'films', words: ['之'], short: 'rv_s103_among', full: 'rv_s103_among_not', meant: LINE_B.among },
];

let turnB = 0;
const askB = (): void => { courier(-3.6, .2, { r: .4, mood: turnB === 0 ? 'wave' : '' }); show(p('slip'), 3.6, -.3, .7); };
const doB = acts(() => turnB, ['wished', 'truefriend', 'looked'], 'spilt');
const actB = (_: string[], right: boolean): void => { doB(right); if (right) turnB++; };
const ASKS_B: Errand[] = [
  { slots: [['祝你', '怕你'], ['今后', '以前'], ['一切顺利', '一直下雨']], want: ['祝你', '今后', '一切顺利'], about: ['祝', '今后', '一切'], line: lineOf('rv_s103_wish'), does: actB,
    say: V('Thư gửi đi phải mở đầu bằng lời chúc: CHÚC BẠN TỪ NAY MỌI VIỆC SUÔN SẺ.', 'A letter opens with a wish: MAY EVERYTHING GO SMOOTHLY FROM NOW ON.'), said: V('Đúng! Lời chúc nở thành nắng. Giờ nói bạn thật sự.', 'Right! The wish blooms into sunshine. Now speak of a true friend.'),
    gag: got => told(got.join(''), `${{ 祝你: 'Chúc bạn', 怕你: 'Sợ bạn' }[got[0]]} ${{ 今后: 'từ nay', 以前: 'trước đây' }[got[1]]} ${{ 一切顺利: 'mọi việc suôn sẻ', 一直下雨: 'mưa mãi' }[got[2]]}.`, `${{ 祝你: 'I wish you', 怕你: 'I fear you' }[got[0]]} ${{ 今后: 'from now on', 以前: 'before' }[got[1]]} ${{ 一切顺利: 'everything goes smoothly', 一直下雨: 'it rains for good' }[got[2]]}.`, [
      V('Lá thư giật mình co rúm. CHÚC BẠN là 祝你.', 'The letter shrinks back. I WISH YOU is 祝你.'), V('Lá thư bay ngược về hôm qua. TỪ NAY là 今后.', 'The letter flies back into yesterday. FROM NOW ON is 今后.'), V('Cả bến đò che ô. SUÔN SẺ là 顺利.', 'The whole quay opens umbrellas. SMOOTHLY is 顺利.')], got, ['祝你', '今后', '一切顺利']) },
  { slots: [['你是我', '你吃我'], ['真正的', '纸做的'], ['朋友', '饺子']], want: ['你是我', '真正的', '朋友'], about: ['你', '真正', '朋友'], line: lineOf('rv_s103_friend'), does: actB,
    say: V('Viết cho Tiểu Mãn: BẠN LÀ NGƯỜI BẠN THẬT SỰ CỦA MÌNH.', 'Write to Xiaoman: YOU ARE MY TRUE FRIEND.'), said: V('Đúng! Tiểu Mãn đỏ cả tai. Còn một câu.', 'Right! Xiaoman blushes to the ears. One more.'),
    gag: got => told(got.join(''), `${{ 你是我: 'Bạn là', 你吃我: 'Bạn ăn' }[got[0]]} ${{ 朋友: 'người bạn', 饺子: 'cái bánh chẻo' }[got[2]]} ${{ 真正的: 'thật sự', 纸做的: 'bằng giấy' }[got[1]]} của mình.`, `${{ 你是我: 'You are my', 你吃我: 'You eat my' }[got[0]]} ${{ 真正的: 'true', 纸做的: 'paper' }[got[1]]} ${{ 朋友: 'friend', 饺子: 'dumpling' }[got[2]]}.`, [
      V('Bát Giới nghe “ăn” là chạy tới. BẠN LÀ là 你是.', 'Pigsy runs up at the word “eat”. YOU ARE is 你是.'), V('Người bạn hóa thành tờ giấy. THẬT SỰ là 真正.', 'The friend turns into paper. TRUE is 真正.'), V('Lá thư đầy mùi nhân thịt. BẠN là 朋友.', 'The letter smells of filling. A FRIEND is 朋友.')], got, ['你是我', '真正的', '朋友']) },
  { slots: [['这封信', '这只鞋'], ['值得', '害怕'], ['看一看', '洗一洗']], want: ['这封信', '值得', '看一看'], about: ['信', '值得', '看'], line: lineOf('rv_s103_read_it'), does: actB,
    say: V('Người đưa thư cầm lá thư cuối. Nói: LÁ THƯ NÀY ĐÁNG ĐỂ ĐỌC QUA.', 'The courier holds the last letter. Say: THIS LETTER IS WORTH A LOOK.'),
    gag: got => told(got.join(''), `${{ 这封信: 'Lá thư này', 这只鞋: 'Chiếc giày này' }[got[0]]} ${{ 值得: 'đáng', 害怕: 'sợ' }[got[1]]} ${{ 看一看: 'xem qua', 洗一洗: 'giặt qua' }[got[2]]}.`, `${{ 这封信: 'This letter', 这只鞋: 'This shoe' }[got[0]]} ${{ 值得: 'is worth', 害怕: 'is afraid of' }[got[1]]} ${{ 看一看: 'a look', 洗一洗: 'a wash' }[got[2]]}.`, [
      V('Chiếc giày được đem ra đọc. LÁ THƯ là 信.', 'The shoe is held up to be read. A LETTER is 信.'), V('Lá thư run cầm cập. ĐÁNG là 值得.', 'The letter trembles. WORTH is 值得.'), V('Lá thư bị đem giặt, mực trôi cả. XEM là 看.', 'The letter goes into the wash, and the ink runs. To LOOK is 看.')], got, ['这封信', '值得', '看一看']) },
];

/** Lines with a word gone. */
const LOG: Scene[] = [
  { strip: p('seqfuture'), start: '我□一定会更加努力学习。', want: '今后', signs: ['本来', '今后', '从来'], line: 'rv_s103_future', words: ['今后'], about: V('Nhìn mũi tên đi về phía trước.', 'See the arrow that points ahead.'), said: V('Đúng: 今后, TỪ NAY VỀ SAU. Dòng tiếp theo.', 'Right: 今后, FROM NOW ON. Next line.'),
    oops: { 本来: [p('shower'), V('本来 kể chuyện lúc đầu, không nói việc sẽ làm. TỪ NAY: 今后!', '本来 speaks of how things began, not of what will be. FROM NOW ON: 今后!')], 从来: [p('faraway'), V('从来 đi với chuyện chưa từng xảy ra, không nói tương lai. TỪ NAY: 今后!', '从来 goes with what has never happened, not with the future. FROM NOW ON: 今后!')] } },
  { strip: p('seqworth'), start: '这部电影很□一看。', want: '值得', signs: ['重视', '随便', '值得'], line: 'rv_s103_worth', words: ['值得'], about: V('Màn chiếu được thả tim.', 'The screen has a heart on it.'), said: V('Đúng: 值得, ĐÁNG. Dòng tiếp theo.', 'Right: 值得, WORTH IT. Next line.'),
    oops: { 重视: [p('safety'), V('重视 cần một người coi trọng cái gì đó, không đi trước 一看. ĐÁNG: 值得!', '重视 needs somebody who values a thing, and cannot stand before 一看. WORTH: 值得!')], 随便: [p('sit'), V('随便 là tùy tiện, nghe như xem cho qua. ĐÁNG XEM: 值得!', '随便 is casual, as if watching any old way. WORTH SEEING: 值得!')] } },
  { strip: p('seqamong'), start: '这是我最喜欢的电影□一。', want: '之', signs: ['之', '一切', '真正'], line: 'rv_s103_among', words: ['之'], about: V('Một tấm được khoanh giữa cả hàng.', 'One card is circled out of a row.'), said: V('Đúng: 之一, một TRONG NHỮNG. Dòng cuối.', 'Right: 之一, one OF them. Last line.'),
    oops: { 一切: [p('allwell'), V('一切 là mọi thứ, không ghép với 一 để nói “một trong”. Đúng là 之一!', '一切 is everything, and cannot join 一 to say “one of”. It is 之一!')], 真正: [p('friend'), V('真正 đứng trước danh từ, không đứng trước 一. MỘT TRONG: 之一!', '真正 stands before a noun, not before 一. ONE OF: 之一!')] } },
  { strip: p('seqall'), start: '别担心，这里的□都很顺利。', want: '一切', signs: ['随便', '今后', '一切'], line: 'rv_s103_everything', words: ['一切'], about: V('Nhà nào cũng được đánh dấu.', 'Every house is ticked.'), said: V('', ''),
    oops: { 随便: [p('sit'), V('随便 không làm chủ ngữ cho câu này. MỌI THỨ: 一切!', '随便 cannot be the subject of this line. EVERYTHING: 一切!')], 今后: [p('study'), V('今后 nói về thời gian, không phải “mọi thứ”. MỌI THỨ: 一切!', '今后 is a time, not “everything”. EVERYTHING: 一切!')] } },
];

/** The three ways to answer the last slip. All are right: the slip is the player's. */
const ANSWERS = [
  { k: 'yes', what: 'stamped', line: 'rv_s103_reply_yes', button: V('Trả lời thật', 'Answer them') },
  { k: 'visit', what: 'heard', line: 'rv_s103_reply_visit', button: V('Xin ghé thăm nữa', 'Ask for a visit') },
  { k: 'wait', what: 'folded', line: 'rv_s103_reply_wait', button: V('Cứ để chờ', 'Leave it waiting') },
] as const;
type Answer = typeof ANSWERS[number]['k'];
/** The answer the player chose, if any: what the village shows of it at the end. */
const answered = (): typeof ANSWERS[number] => ANSWERS.find(a => a.k === save.at.s103_reply) ?? ANSWERS[2];
/** What the slip says now: received, heard or only sent. */
const STATUS: Record<Answer, Both> = {
  yes: V('ĐÃ NHẬN: con dấu cá đỏ đóng lên phiếu.', 'RECEIVED: a red fish stamp is on the slip.'),
  visit: V('ĐÃ NGHE: làng nghe thấy bạn, và sẽ ghé thăm. Phiếu chưa đóng dấu.', 'HEARD: the village has heard you and will visit. The slip has no stamp yet.'),
  wait: V('ĐÃ GỬI: thư vẫn gấp, chờ bạn. Đường thư vẫn mở.', 'SENT: the letter stays folded and waits. The route stays open.'),
};
const reply: Step = {
  who: 'villager', name: () => COURIER, label: V('Trả lời lá thư cuối', 'Answer the last letter'), next: 'rv_s103b_end', apart: true, watch: () => FOUR,
  say: V('Phiếu cuối cùng ghi tên bạn. Trả lời, xin họ ghé thăm lần nữa, hay để chờ: cách nào cũng được, người đưa thư sẽ đọc lại điều bạn chọn.', 'The last slip has your name on it. Answer, ask for another visit, or leave it waiting: every choice is fine, and the courier reads back what you chose.'),
  after: V('Người đưa thư đọc lại đúng điều bạn chọn.', 'The courier reads back exactly what you chose.'),
  get line() { return lineOf('rv_s103_hear'); },
  enter: () => { clearCloth(); clearProps(); ANSWERS.forEach((a, i) => show(p(a.what), (i - 1) * 2.8, -.7, .92)); place(2.8, 4.8); },
  go: (): Target[] => ANSWERS.map((a, i): Target => ({ x: (i - 1) * 2.8, z: 1.1, reach: 1.3, y: 3.4, id: a.k, button: a.button,
    act: () => { save.at.s103_reply = a.k; store(); clearCloth(); show(p(a.what), 0, -1.9, 1.1); courier(-3.4, -1.3, { r: .4, mood: 'cheer' }); burst(0, 2, -1.2, 34, GOLD); solved(lineOf(a.line)); } })),
};

const TWO: Record<string, Step> = {
  rv_s103b_intro: evening(halves(tell({
    who: 'villager', name: () => XIAOMAN, line: () => 'rv_s103_hear', next: 'rv_s103b_voice', watch: ROOM,
    enter: () => { fresh(); show(p('slip'), -4.1, -3.2, .9); girl(-1.8, -2.5, { r: .2 }); courier(0, -2.7, { mood: 'wave' }); it(1.8, -2.5, { r: -.3 }); show(p('lanterns'), 4.1, -3.2, .9); place(4.9, .7); },
    text: () => V('Trong đàn cá còn một phiếu chưa xác nhận, ghi tên bạn. Từ dưới giếng, giọng Tiểu Mãn vang lên: “Mình nghe thấy bạn rồi. Bạn có nghe thấy mình không?”', 'Among the fish is one slip still unconfirmed, with your name on it. From the well comes Xiaoman’s voice: “I can hear you. Can you hear me?”'),
  }))),
  rv_s103b_voice: evening(chosen({
    who: XIAOMAN, label: V('Đâu là giọng thật?', 'Which one is a real voice?'), next: 'rv_s103b_teach1', line: 'rv_s103_hear', then: 'rv_s103_voice', button: V('Đây là giọng thật', 'This is a voice'),
    say: V('Tiếng vọng lặp lại lời bạn. Giọng thật thì đáp điều mới. Hình nào là giọng thật?', 'An echo says your words back. A voice answers something new. Which one is a voice?'),
    after: V('Giọng thật nói điều mới: “Hôm nay ở đây mưa rồi, bên bạn thì sao?”', 'A real voice says something new: “It rained here today. What about your side?”'),
    boards: [
      { k: 'echo', what: 'echo', no: V('Ba bong bóng giống hệt, nhỏ dần: chỉ là tiếng vọng.', 'Three bubbles alike, getting smaller: only an echo.') },
      { k: 'mirror', what: 'mirror', no: V('Người trong gương là chính bạn, chưa ai đáp cả.', 'The one in the glass is yourself, and nobody has answered.') },
      { k: 'answer', what: 'answer' },
    ],
  })),
  rv_s103b_teach1: evening(teach({
    who: 'sandy', next: 'rv_s103b_signs',
    list: [
      { ch: '后', word: '今后', say: V('后: phía sau, về sau. 今 nay + 后: TỪ NAY VỀ SAU!', '后 is behind, afterwards. 今, now, + 后: FROM NOW ON!'), does: alone('study') },
      { ch: '利', word: '顺利', say: V('禾 lúa và 刂 dao gặt: 利, lợi. 顺 + 利: SUÔN SẺ!', '禾, grain, and 刂, a sickle, make 利, gain. 顺 + 利: SMOOTHLY!'), does: alone('voyage') },
      { ch: '便', word: '随便', only: PARTS.便, say: V('更 có sẵn. Viết 亻 bên trái: 便. 随 theo + 便: TÙY Ý!', '更 is there. Write 亻 on the left: 便. 随, to follow, + 便: AS YOU LIKE!'), does: alone('sit') },
      { ch: '切', word: '一切', say: V('七 và 刀 dao: 切. 一 + 切: MỌI THỨ!', '七 and 刀, a knife: 切. 一 + 切: EVERYTHING!'), does: alone('allwell') },
    ],
    after: V('今后 là từ nay, 一切 là mọi thứ.', '今后 is from now on, and 一切 is everything.'),
  })),
  rv_s103b_signs: evening(impostor({
    who: 'sandy', words: HOME_B.slice(0, 4), next: 'rv_s103b_hear1',
    say: V('Nhãn trên bến lẫn hết, mỗi lượt một cái sai. Cái nào?', 'The labels on the quay are muddled, one each time. Which one?'),
    after: V('Nhãn đúng cả. Giờ nghe người đưa thư đọc!', 'Every label is right. Now listen to the courier!'),
    rounds: [
      { said: V('Đúng! Ngồi đâu cũng được là 随便. Thêm lượt nữa.', 'Right! Sitting wherever you like is 随便. Once more.'), stands: [
        { hz: '今后', under: (x, z) => show(p('study'), x, z, .9), no: V('Cột cao dần về phía trước: 今后 đúng rồi.', 'The bars rise ahead: 今后 is right.'), words: ['今后'] },
        { hz: '顺利', under: (x, z) => show(p('voyage'), x, z, .9), no: V('Lên đường êm thấm: 顺利 đúng rồi.', 'Setting off well: 顺利 is right.'), words: ['顺利'] },
        { hz: '一切', under: (x, z) => show(p('sit'), x, z, .9), lies: true, truth: '随便', words: ['一切', '随便'] },
      ] },
      { said: V('Đúng! Nhà nào cũng ổn là 一切. Lượt cuối.', 'Right! Every house is fine: 一切. Last one.'), stands: [
        { hz: '顺利', under: (x, z) => show(p('allwell'), x, z, .9), lies: true, truth: '一切', words: ['顺利', '一切'] },
        { hz: '随便', under: (x, z) => show(p('sit'), x, z, .9), no: V('Ghế nào cũng ngồi được: 随便 đúng rồi.', 'Any seat will do: 随便 is right.'), words: ['随便'] },
        { hz: '今后', under: (x, z) => show(p('study'), x, z, .9), no: V('Từ nay học chăm: 今后 đúng rồi.', 'Studying from now on: 今后 is right.'), words: ['今后'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '一切', under: (x, z) => show(p('allwell'), x, z, .9), no: V('Mọi nhà đều được đánh dấu: 一切 đúng rồi.', 'Every house is ticked: 一切 is right.'), words: ['一切'] },
        { hz: '随便', under: (x, z) => show(p('voyage'), x, z, .9), lies: true, truth: '顺利', words: ['随便', '顺利'] },
        { hz: '今后', under: (x, z) => show(p('study'), x, z, .9), no: V('Nhìn về phía trước: 今后 đúng rồi.', 'Looking ahead: 今后 is right.'), words: ['今后'] },
      ] },
    ],
  })),
  rv_s103b_hear1: evening(heard(COURIER, hearFour({
    row: FOUR_B, calls: CALLS_B, next: 'rv_s103b_ink1', name: () => COURIER, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Người đưa thư đọc bốn lời chúc trong túi thư. Nghe rồi tới đúng hình!', 'The courier reads four wishes from the bag. Listen, and go to the right picture!'),
    after: V('Từ nay, suôn sẻ, tùy ý, mọi thứ: nghe là rõ!', 'From now on, smoothly, as you like and everything: all clear!'),
  }))),
  rv_s103b_ink1: evening(mend({
    who: 'tripitaka', words: HOME_B.slice(0, 4), trace: true, hide: true, next: 'rv_s103b_teach2',
    get only() { return { 便: PARTS.便 }; },
    holes: [
      { hz: '今后', at: 1, caption: V('từ nay về sau', 'from now on'), line: '今后' },
      { hz: '顺利', at: 1, caption: V('suôn sẻ', 'smoothly'), line: '顺利' },
      { hz: '随便', at: 1, caption: V('tùy ý', 'as you like'), line: '随便' },
      { hz: '一切', at: 1, caption: V('mọi thứ', 'everything'), line: '一切' },
    ],
    say: i => [V('Sương đọng làm nhòe chữ! “TỪ NAY”: chữ cuối, 后.', 'Dew has blurred the words! “FROM NOW ON”: the last character, 后.'), V('“SUÔN SẺ”: chữ cuối, 利.', '“SMOOTHLY”: the last character, 利.'), V('“TÙY Ý”: phần bên trái của 便.', '“AS YOU LIKE”: the left side of 便.'), V('“MỌI THỨ”: chữ cuối, 切.', '“EVERYTHING”: the last character, 切.')][i],
    after: V('Lời chúc đọc được rồi. Còn một nửa lá thư!', 'The wishes can be read. Half the letter is left!'),
  })),
  rv_s103b_teach2: evening(teach({
    who: 'tripitaka', next: 'rv_s103b_read',
    list: [
      { ch: '正', word: '真正', say: V('正: ngay ngắn. 真 thật + 正: THẬT SỰ!', '正 is upright. 真, true, + 正: REAL, TRULY!'), does: alone('friend') },
      { ch: '之', word: '之', say: V('之: chữ nối trang trọng, như 的. 之一: một TRONG NHỮNG!', '之 is a formal link like 的. 之一 is one OF them!'), does: alone('films') },
      { ch: '值', word: '值得', only: PARTS.值, say: V('亻 có sẵn. Viết 直 bên phải: 值, giá trị. 值 + 得: ĐÁNG!', '亻 is there. Write 直 on the right: 值, value. 值 + 得: WORTH IT!'), does: alone('ticket') },
    ],
    after: V('真正 là thật, 之一 là một trong số, 值得 là đáng.', '真正 is real, 之一 is one of many, and 值得 is worth it.'),
  })),
  rv_s103b_read: evening(readTo({
    who: 'sandy', name: V('Ba dòng trong thư', 'Three lines of the letter'), label: GO, button: HERE, words: ['真正', '之', '值得'], row: FRIENDS, next: 'rv_s103b_hear2',
    say: V('Lá thư gửi bạn có ba dòng. Đọc từng dòng: nó nói về hình nào?', 'The letter to you has three lines. Read each one: which picture is it about?'),
    after: V('Dòng nào hình nấy!', 'Every line has its picture!'),
    notices: [
      { line: 'rv_s103_among', words: ['之'], need: 'films', meant: LINE_B.among, said: V('Đúng: một trong những phim hay nhất! Dòng tiếp theo.', 'Right: one of the best films! Next line.') },
      { line: 'rv_s103_real', words: ['真正'], need: 'friend', meant: LINE_B.real, said: V('Đúng: bạn thật sự! Còn một dòng.', 'Right: a true friend! One left.') },
      { line: 'rv_s103_worth', words: ['值得'], need: 'ticket', meant: LINE_B.worth, said: V('', '') },
    ],
  })),
  rv_s103b_hear2: evening(heard(COURIER, hearFour({
    row: FRIENDS, calls: FRIENDS_CALLS, next: 'rv_s103b_say', name: () => COURIER, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Người đưa thư đọc lại lá thư. Nghe rồi tới đúng hình!', 'The courier reads the letter aloud. Listen, and go to the right picture!'),
    after: V('Thật sự, một trong, đáng: nghe là phân biệt!', 'Real, one of and worth it: you can hear them apart!'),
  }))),
  rv_s103b_say: evening(counted(() => { turnB = 0; }, errands(beside(askB), {
    who: 'wukong', words: ['祝', '今后', '一切', '你', '真正', '朋友', '信', '值得', '看'], whole: true, next: 'rv_s103b_ink2',
    after: V('Lời chúc, người bạn, lá thư đáng đọc: thư đã soạn xong.', 'A wish, a friend and a letter worth reading: the letter is composed.'), rounds: ASKS_B,
  }))),
  rv_s103b_ink2: evening(mend({
    who: 'tripitaka', words: ['真正', '之', '值得', '顺利'], hide: true, next: 'rv_s103b_log',
    get only() { return { 值: PARTS.值 }; },
    holes: [
      { hz: '真正', at: 1, caption: V('thật sự', 'truly'), line: '真正' },
      { hz: '之', at: 0, caption: V('của, trong số', 'of'), line: '之' },
      { hz: '值得', at: 0, caption: V('đáng', 'worth'), line: '值得' },
      { hz: '顺利', at: 1, caption: V('suôn sẻ', 'smoothly'), line: '顺利' },
    ],
    say: i => [V('Ghi từ trí nhớ! “THẬT SỰ”: chữ cuối, 正.', 'Write from memory! “TRULY”: the last character, 正.'), V('“CỦA”, trang trọng: 之.', '“OF”, formally: 之.'), V('“ĐÁNG”: phần bên phải của 值.', '“WORTH”: the right side of 值.'), V('“SUÔN SẺ”: chữ cuối, 利.', '“SMOOTHLY”: the last character, 利.')][i],
    after: V('Ghi xong. Còn bốn dòng thủng chữ.', 'Written. Four lines still have holes.'),
  })),
  rv_s103b_log: evening(finishing(LOG, {
    who: 'sandy', name: () => V('Những dòng thủng chữ', 'Lines with holes'), label: HOLE, words: ['今后', '值得', '之', '一切'], next: 'rv_s103b_pig', ask: CHOOSE, size: .95, from: .45,
    after: V('Dòng nào cũng liền lại rồi!', 'Every line is whole again!'),
  })),
  rv_s103b_pig: evening(readable(lies({
    words: ['顺利', '随便', '真正', '值得'], next: 'rv_s103b_reply',
    say: V('Bát Giới đọc chú thích theo ý hắn. Khớp thì tới 对, không khớp thì tới 不对!', 'Pigsy reads out the notes in his own way. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới bảo việc đáng làm nhất từ nay về sau là ăn.', 'Pigsy says the thing most worth doing from now on is eating.'),
    rounds: [
      { line: lineOf('rv_s103_smooth'), honest: true, words: ['顺利'], no: V('Người lên đường, có dấu tích: 工作顺利 nói đúng!', 'Somebody setting off with a tick: 工作顺利 is true!'), scene: () => show(p('voyage'), 1.4, .1, .95) },
      { line: lineOf('rv_s103_casual'), honest: false, words: ['随便'], no: V('Đây là bàn sách, đâu có ai rủ ngồi!', 'That is a study desk, and nobody is offering a seat!'), scene: () => show(p('study'), 1.4, .1, .95) },
      { line: lineOf('rv_s103_real'), honest: false, words: ['真正'], no: V('Đây là màn chiếu bốn phim, đâu có người bạn nào!', 'Those are films on a screen, and there is no friend!'), scene: () => show(p('films'), 1.4, .1, .95) },
      { line: lineOf('rv_s103_worth'), honest: true, words: ['值得'], no: V('Màn chiếu bốn sao: 值得一看 nói đúng!', 'A screen with four stars: 值得一看 is true!'), scene: () => show(p('ticket'), 1.4, .1, .95) },
    ],
  }))),
  rv_s103b_reply: evening(reply),
  rv_s103b_end: evening({
    who: 'wukong', read: true, apart: true, next: 'rv_s103c_intro', watch: () => ROOM, card: () => wonCard(HOME_B, g),
    enter: () => { show(p(answered().what), -4.1, -3.2, .9); girl(-1.8, -2.5, { r: .2, mood: 'cheer' }); courier(0, -2.7, { mood: 'cheer' }); it(1.8, -2.5, { r: -.2, mood: 'cheer' }); place(4.9, .6); tomorrow(...HOME_B); sfx.win(); later(.6, () => say(lineOf(answered().line))); },
    say: () => { const s = STATUS[answered().k]; return V(`${s.vi} Người đưa thư còn phải viết báo cáo. Nghỉ ở đây hay đi tiếp?`, `${s.en} The courier still has a report to write. Rest here, or go on?`); },
  }),
};

// ---- Chapter 103C: As a neighbour -------------------------------------------------------------------------------------------------------------
const FOUR_C: Row = {
  safety: one(0, 'safety', 'Thầy đội mũ bảo hộ, vạch qua đường trước trường: 重视学生的安全.', 'A teacher in a hard hat and a crossing before the school: 重视学生的安全.'),
  summary: one(1, 'summary', 'Bảng gạch đầu dòng và dấu tích: 总结重点.', 'A board of bullet points and a tick: 总结重点.'),
  spare: spare(2),
  helping: one(3, 'helping', 'Một người bạn đỡ người kia khuân hộp: 作为朋友.', 'A friend helps the other with a box: 作为朋友.'),
};
const LINE_C = {
  value: V('学校非常重视学生的安全: rất COI TRỌNG.', '学校非常重视学生的安全: they VALUE it greatly.'),
  summary: V('学期结束时老师会总结重点: thầy cô TỔNG KẾT.', '学期结束时老师会总结重点: the teacher SUMS UP.'),
  as: V('作为朋友，我应该帮助你: LÀ bạn thì nên giúp.', '作为朋友，我应该帮助你: AS a friend I ought to help.'),
};
const CALLS_C: Call[] = [
  { need: 'summary', words: ['总结'], short: 'rv_s103_summary', full: 'rv_s103_summary_not', meant: LINE_C.summary },
  { need: 'helping', words: ['作为'], short: 'rv_s103_as', full: 'rv_s103_as_not', meant: LINE_C.as },
  { need: 'safety', words: ['重视'], short: 'rv_s103_value', full: 'rv_s103_value_not', meant: LINE_C.value },
];

type Page = 'office' | 'village' | 'near';
const PAGES: Spot<Page>[] = [
  { k: 'office', x: -2.8, open: p('qoffice'), full: p('loffice'), is: V('Cột này: văn phòng đã ghi gì.', 'This column: what the office recorded.') },
  { k: 'village', x: 0, open: p('qvillage'), full: p('lvillage'), is: V('Cột này: dân làng coi trọng gì.', 'This column: what the villagers value.') },
  { k: 'near', x: 2.8, open: p('qnear'), full: p('lnear'), is: V('Cột này: điều người hàng xóm làm.', 'This column: what a neighbour does.') },
];
const REPORTS: Told<Page>[] = [
  { need: 'village', key: 'rv_s103_valued', words: ['重视'], meant: V('村里人最重视的是雨: người làng coi trọng nhất là MƯA.', '村里人最重视的是雨: what the villagers value most is RAIN.'), said: V('Đúng: mưa là điều làng coi trọng! Cột tiếp theo.', 'Right: the rain is what the village values! Next column.') },
  { need: 'near', key: 'rv_s103_asnext', words: ['作为'], meant: V('作为邻居，他们记得每个人: LÀ hàng xóm thì nhớ từng người.', '作为邻居，他们记得每个人: AS neighbours they remember everyone.'), said: V('Đúng: hàng xóm nhớ từng người! Cột cuối.', 'Right: neighbours remember everyone! The last column.') },
  { need: 'office', key: 'rv_s103_office', words: ['总结'], meant: V('办公室总结了送到的信: văn phòng TỔNG KẾT thư đã đến.', '办公室总结了送到的信: the office SUMMED UP the letters.'), said: V('', '') },
];

let turnC = 0;
const askC = (): void => { courier(-3.6, .2, { r: .4, mood: turnC === 0 ? 'wave' : '' }); show(p('rainmap'), 3.6, -.3, .7); };
const doC = (right: boolean): void => {
  clearCloth(); it(1.4, .1, { r: -.3, mood: right ? 'cheer' : 'sad' }); courier(-1.8, .3, { r: .4, mood: right ? 'cheer' : '' });
  show(p(right ? turnC === 0 ? 'carried' : 'delivered' : 'eaten'), -.2, -1, .85); poof(right);
};
const actC = (_: string[], right: boolean): void => { doC(right); if (right) turnC++; };
const ASKS_C: Errand[] = [
  { slots: [['作为邻居', '作为饺子'], ['我很重视', '我很害怕'], ['你们', '鞋子']], want: ['作为邻居', '我很重视', '你们'], about: ['作为', '重视', '你们'], line: lineOf('rv_s103_neighbour'), does: actC,
    say: V('Dòng cuối của bạn, viết như một người hàng xóm: LÀ HÀNG XÓM, MÌNH RẤT COI TRỌNG CÁC BẠN.', 'Your last line, written as a neighbour: AS A NEIGHBOUR, I CARE ABOUT YOU ALL.'), said: V('Đúng! Quỷ Nuốt Chữ ngậm lá thư mà không nhai. Dặn nó thêm một câu.', 'Right! The Word-Eater holds the letter and does not chew. Give it one more line.'),
    gag: got => told(got.join(''), `${{ 作为邻居: 'Là hàng xóm', 作为饺子: 'Là bánh chẻo' }[got[0]]}, ${{ 我很重视: 'mình rất coi trọng', 我很害怕: 'mình rất sợ' }[got[1]]} ${{ 你们: 'các bạn', 鞋子: 'đôi giày' }[got[2]]}.`, `${{ 作为邻居: 'As a neighbour', 作为饺子: 'As a dumpling' }[got[0]]}, ${{ 我很重视: 'I value', 我很害怕: 'I fear' }[got[1]]} ${{ 你们: 'you all', 鞋子: 'the shoe' }[got[2]]}.`, [
      V('Quỷ há miệng định cắn: bánh mà! HÀNG XÓM là 邻居.', 'The Word-Eater opens wide: it’s food! A NEIGHBOUR is 邻居.'), V('Con quỷ cũng sợ theo. COI TRỌNG là 重视.', 'The Word-Eater is frightened too. To VALUE is 重视.'), V('Nó gặm thử đôi giày. CÁC BẠN là 你们.', 'It nibbles the shoe. YOU ALL is 你们.')], got, ['作为邻居', '我很重视', '你们']) },
  { slots: [['请你', '请鱼'], ['带去', '睡觉'], ['别吃掉', '快吃掉']], want: ['请你', '带去', '别吃掉'], about: ['请', '带', '吃'], line: lineOf('rv_s103_carry'), does: actC,
    say: V('Dặn nó: NHỜ BẠN MANG ĐI, ĐỪNG ĂN MẤT NHÉ.', 'Tell it: PLEASE CARRY IT OVER, AND DO NOT EAT IT UP.'),
    gag: got => told(got.join(''), `${{ 请你: 'Nhờ bạn', 请鱼: 'Nhờ cá' }[got[0]]} ${{ 带去: 'mang đi', 睡觉: 'đi ngủ' }[got[1]]}, ${{ 别吃掉: 'đừng ăn mất', 快吃掉: 'ăn mau đi' }[got[2]]}.`, `${{ 请你: 'Would you', 请鱼: 'Would the fish' }[got[0]]} ${{ 带去: 'carry it', 睡觉: 'sleep' }[got[1]]}, ${{ 别吃掉: 'and do not eat it', 快吃掉: 'and eat it quickly' }[got[2]]}.`, [
      V('Đàn cá ngó lên, chẳng ai mang gì. NHỜ BẠN là 请你.', 'The fish look up, and nobody carries anything. WOULD YOU is 请你.'), V('Nó lăn ra ngủ luôn. MANG ĐI là 带去.', 'It lies down and sleeps. To CARRY is 带去.'), V('Nó mừng quá suýt nuốt cả phong bì. ĐỪNG là 别.', 'It is so glad it nearly swallows the envelope. DO NOT is 别.')], got, ['请你', '带去', '别吃掉']) },
];

/** The words of Land 4, from the list itself, and how many of them are learned. */
const land = (): LandCount => countLand(save, [...book.byId.keys()].filter(id => id.startsWith('hsk4_')), RULES);
/** The missing words that were met: only those can be asked about. */
const owed = (): string[] => land().missing.filter(id => (save.words[id]?.last ?? -1) >= 0);
/** Practice for the words that are still missing: each is asked in a way it has not passed yet. The checkpoint stays at the end of the stage. */
function practise(): void {
  const all = pool(), can = (id: string): ReturnType<typeof kindsFor> => { const kinds = kindsFor(id, all.length, true), open = kinds.filter(k => !save.words[id]?.kinds.includes(k)); return open.length ? open : kinds; };
  const asked = planGate({ ids: owed().slice(0, tune.ticket_words), can, pool: all, alike, easierAfter: tune.easier_after, save, rng }), steps: Record<string, Step> = {};
  if (!asked.length) return;
  asked.forEach((question, i) => {
    const s = ask(question, { x: 0, z: -1.6, px: 0, pz: 3.2 }, { who: 'tripitaka', buttons: () => [{ text: V('Thôi, để sau', 'Enough for now'), key: 'G', press: () => to('rv_s103c_end') }], next: i < asked.length - 1 ? `rv_s103_slip${i + 1}` : 'rv_s103c_end' });
    steps[`rv_s103_slip${i}`] = { ...s, enter: () => { clearCloth(); showScene('s103_well'); setRain(false); hour(.35); place(0, 3.2); s.enter?.(); } };
  });
  addSteps(steps, 'rv_s103_slip'); to('rv_s103_slip0');
}
/** What the courier's book says. */
const tally = (): string => {
  const n = land(), left = owed().slice(0, tune.ticket_words).map(id => book.byId.get(id)!.hanzi).join(' · ') + (owed().length > tune.ticket_words ? '…' : '');
  return `<p id="land4">${T(V(`Sổ thư vùng 4: đã thuộc ${n.done}/${n.total} từ.`, `Land 4 post book: ${n.done}/${n.total} words learned.`))}${left ? ` ${T(V('Còn thiếu', 'Still missing'))}: ${left}` : ''}</p>`;
};

const THREE: Record<string, Step> = {
  rv_s103c_intro: evening(halves(tell({
    who: 'villager', name: () => COURIER, line: () => 'rv_s103_report', next: 'rv_s103c_teach', watch: ROOM,
    enter: () => { fresh(); show(p('qoffice'), -4.1, -3.2, .9); girl(-1.8, -2.5, { r: .2 }); courier(0, -2.7, { mood: 'wave' }); it(1.8, -2.5, { r: -.3 }); show(p('rainmap'), 4.1, -3.2, .9); place(4.9, .7); },
    text: () => V('Văn phòng ghi sổ bằng con số. Dân làng thì nhớ cơn mưa và hàng xóm. Người đưa thư còn thiếu ba chữ trong báo cáo, và một dòng của bạn.', 'The office keeps its book in numbers. The villagers remember the rain and their neighbours. Three words are missing from the courier’s report, and so is a line from you.'),
  }))),
  rv_s103c_teach: evening(teach({
    who: 'sandy', next: 'rv_s103c_signs',
    list: [
      { ch: '视', word: '重视', say: V('礻 và 见 thấy: 视, nhìn. 重 nặng + 视: COI TRỌNG!', '礻 and 见, to see, make 视, to look. 重, heavy, + 视: to VALUE!'), does: alone('safety') },
      { ch: '总', word: '总结', say: V('总: gộp lại. 总 + 结 thắt lại: TỔNG KẾT!', '总 is all together. 总 + 结, to tie up: to SUM UP!'), does: alone('summary') },
      { ch: '作', word: '作为', say: V('亻 người và 乍: 作, làm. 作 + 为: VỚI TƯ CÁCH là!', '亻, a person, and 乍 make 作, to act. 作 + 为: AS!'), does: alone('helping') },
    ],
    after: V('重视 là coi trọng, 总结 là gộp lại, 作为 là với tư cách.', '重视 is to value, 总结 is to sum up, and 作为 is in the role of.'),
  })),
  rv_s103c_signs: evening(impostor({
    who: 'sandy', words: HOME_C, next: 'rv_s103c_hear',
    say: V('Ba nhãn trên báo cáo, mỗi lượt một cái sai. Cái nào?', 'Three tags on the report, one wrong each time. Which one?'),
    after: V('Nhãn đúng cả. Giờ nghe người đưa thư đọc!', 'Every tag fits. Now listen!'),
    rounds: [
      { said: V('Đúng! Bảng gạch đầu dòng là 总结. Thêm lượt nữa.', 'Right! The bullet points are 总结. Once more.'), stands: [
        { hz: '重视', under: (x, z) => show(p('safety'), x, z, .9), no: V('Mũ bảo hộ trước trường: 重视 đúng rồi.', 'A hard hat before the school: 重视 is right.'), words: ['重视'] },
        { hz: '作为', under: (x, z) => show(p('summary'), x, z, .9), lies: true, truth: '总结', words: ['作为', '总结'] },
        { hz: '重视', under: (x, z) => show(p('safety'), x, z, .9), no: V('Cẩn thận từng em: 重视 đúng rồi.', 'Care for every child: 重视 is right.'), words: ['重视'] },
      ] },
      { said: V('Đúng! Bạn giúp bạn là 作为. Lượt cuối.', 'Right! A friend helping is 作为. Last one.'), stands: [
        { hz: '总结', under: (x, z) => show(p('helping'), x, z, .9), lies: true, truth: '作为', words: ['总结', '作为'] },
        { hz: '总结', under: (x, z) => show(p('summary'), x, z, .9), no: V('Gạch đầu dòng: 总结 đúng rồi.', 'Bullet points: 总结 is right.'), words: ['总结'] },
        { hz: '重视', under: (x, z) => show(p('safety'), x, z, .9), no: V('Coi trọng an toàn: 重视 đúng rồi.', 'Valuing safety: 重视 is right.'), words: ['重视'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '作为', under: (x, z) => show(p('helping'), x, z, .9), no: V('Làm một người bạn: 作为 đúng rồi.', 'In the role of a friend: 作为 is right.'), words: ['作为'] },
        { hz: '总结', under: (x, z) => show(p('safety'), x, z, .9), lies: true, truth: '重视', words: ['总结', '重视'] },
        { hz: '作为', under: (x, z) => show(p('helping'), x, z, .9), no: V('Giúp như bạn bè: 作为 đúng rồi.', 'Helping as a friend: 作为 is right.'), words: ['作为'] },
      ] },
    ],
  })),
  rv_s103c_hear: evening(heard(COURIER, hearFour({
    row: FOUR_C, calls: CALLS_C, next: 'rv_s103c_ink1', name: () => COURIER, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Người đưa thư đọc ba câu trong báo cáo. Nghe rồi tới đúng hình!', 'The courier reads three lines of the report. Listen, and go to the right picture!'),
    after: V('Coi trọng, tổng kết, với tư cách: nghe là rõ!', 'To value, to sum up and as: all clear by ear!'),
  }))),
  rv_s103c_ink1: evening(mend({
    who: 'tripitaka', words: HOME_C, trace: true, hide: true, next: 'rv_s103c_read',
    holes: [
      { hz: '重视', at: 1, caption: V('coi trọng', 'to value'), line: '重视' },
      { hz: '总结', at: 0, caption: V('tổng kết', 'to sum up'), line: '总结' },
      { hz: '作为', at: 0, caption: V('với tư cách', 'as'), line: '作为' },
    ],
    say: i => [V('Ba chữ cuối của báo cáo! “COI TRỌNG”: chữ cuối, 视.', 'The last three words of the report! “TO VALUE”: the last character, 视.'), V('“TỔNG KẾT”: chữ đầu, 总.', '“TO SUM UP”: the first character, 总.'), V('“VỚI TƯ CÁCH”: chữ đầu, 作.', '“AS”: the first character, 作.')][i],
    after: V('Báo cáo đủ chữ. Giờ so hai cuốn sổ.', 'The report is whole. Now to compare the two books.'),
  })),
  rv_s103c_read: evening(readTo({
    who: 'sandy', name: V('Ba dòng trong báo cáo', 'Three lines of the report'), label: GO, button: HERE, words: HOME_C, row: FOUR_C, next: 'rv_s103c_sort',
    say: V('Ba dòng nữa viết bên lề. Đọc từng dòng: nó đi với hình nào?', 'Three more lines in the margin. Read each one: which picture does it go with?'),
    after: V('Dòng nào hình nấy!', 'Every line has its picture!'),
    notices: [
      { line: 'rv_s103_value', words: ['重视'], need: 'safety', meant: LINE_C.value, said: V('Đúng: an toàn là trên hết! Dòng tiếp theo.', 'Right: safety first! Next line.') },
      { line: 'rv_s103_as', words: ['作为'], need: 'helping', meant: LINE_C.as, said: V('Đúng: bạn giúp bạn! Còn một dòng.', 'Right: a friend helping a friend! One left.') },
      { line: 'rv_s103_summary', words: ['总结'], need: 'summary', meant: LINE_C.summary, said: V('', '') },
    ],
  })),
  rv_s103c_sort: evening(heard(COURIER, filling(PAGES, REPORTS, {
    label: V('Nghe rồi đặt đúng cột', 'Listen and fill the column'), words: ['重视', '总结', '作为'], next: 'rv_s103c_say', button: V('Đặt vào cột này', 'Put it in this column'), slip: p('folded'),
    say: V('Ba cột: văn phòng ghi gì, làng coi trọng gì, hàng xóm làm gì. Nghe rồi đặt đúng cột!', 'Three columns: what the office recorded, what the village values and what a neighbour does. Listen, and fill the right one!'),
    oops: V('Đặt nhầm cột, con số đè lên cơn mưa. Đọc lại nhé.', 'Wrong column, and the numbers cover the rain. He reads it again.'), after: V('Con số chỉ là con số. Làng nhớ mưa và nhớ người.', 'Numbers are only numbers. The village remembers the rain and its people.'),
  }))),
  rv_s103c_say: evening(counted(() => { turnC = 0; }, errands(beside(askC), {
    who: 'wukong', words: ['作为', '重视', '你们', '请', '带', '吃'], whole: true, next: 'rv_s103c_ink2',
    after: V('Quỷ Nuốt Chữ mang lá thư đi, không nuốt một chữ nào.', 'The Word-Eater carries the letter off without swallowing a single word.'), rounds: ASKS_C,
  }))),
  rv_s103c_ink2: evening(mend({
    who: 'tripitaka', words: HOME_C, hide: true, next: 'rv_s103c_rain',
    holes: [
      { hz: '重视', at: 1, caption: V('coi trọng', 'to value'), line: '重视' },
      { hz: '总结', at: 0, caption: V('tổng kết', 'to sum up'), line: '总结' },
      { hz: '作为', at: 0, caption: V('với tư cách', 'as'), line: '作为' },
    ],
    say: i => [V('Ký tên từ trí nhớ! “COI TRỌNG”: chữ cuối, 视.', 'Sign it from memory! “TO VALUE”: the last character, 视.'), V('“TỔNG KẾT”: chữ đầu, 总.', '“TO SUM UP”: the first character, 总.'), V('“VỚI TƯ CÁCH”: chữ đầu, 作.', '“AS”: the first character, 作.')][i],
    after: V('Ký xong. Trời bỗng kéo mây!', 'Signed. Clouds are gathering!'),
  })),
  rv_s103c_rain: evening(halves(tell({
    who: 'villager', name: () => XIAOMAN, line: () => 'rv_s103_rain', next: 'rv_s103c_end', watch: ROOM,
    enter: () => { setRain(true); show(p('rainmap'), -4.1, -3.2, .9); girl(-2.4, -2.5, { r: .2, mood: 'cheer' }); an(-.8, -2.7, { mood: 'cheer' }); it(1, -2.5, { r: -.2, mood: 'cheer' }); courier(2.8, -2.6, { r: -.4, mood: 'wave' }); place(4.9, .7); sfx.win(); },
    text: () => V('Giọt đầu tiên rơi đúng lên tên làng trên bản đồ. Mưa rơi cả hai bờ, vì nhà nào cũng có đường thư, kể cả những nhà còn đang chờ trả lời.', 'The first drop lands on the village name. Rain reaches both banks, because every home has a route, even those still waiting to reply.'),
  }))),
  rv_s103c_end: morning({
    who: 'wukong', read: true, apart: true, watch: () => ROOM, card: () => wonCard(HOME_C, g).replace(/<p>.*<\/p>$/, tally()),
    buttons: () => [...owed().length ? [{ text: V('Luyện từ còn thiếu', 'Practise missing words'), key: 'T', press: practise }] : [], { text: V('Chơi lại chặng này', 'Play this stage again'), key: 'N', press: () => to('rv_s103a_intro') }],
    enter: () => { show(p('boots'), -1.2, -3.2, 1.15); show(p(answered().what), 3.6, -3.2, .8); girl(1.7, -2.7, { r: -.3, mood: 'cheer' }); an(-2.8, -2.4, { r: .3 }); it(3, -1.9, { r: -.5, mood: 'wave' }); place(4.9, .7); tomorrow(...HOME_C); sfx.win(); later(.6, () => say(lineOf('rv_s103_boat'))); },
    say: V('鞋里有一只小船: sáng ra, trong đôi giày Tiểu Mãn phơi có một chiếc thuyền giấy. Bản đồ mưa đã về làng. Làng vẫn ở đây mỗi khi bạn quay lại.', '鞋里有一只小船: in the morning a small paper boat is moored in one of Xiaoman’s boots. The rain map is home. The village is still here whenever you come back.'),
  }),
};

for (const [steps, from] of [[ONE, 'rv_s103a_intro'], [TWO, 'rv_s103b_intro'], [THREE, 'rv_s103c_intro']] as const) onMeadow(steps, from, V('Lá thư gửi chính bạn', 'A letter addressed to you'));
