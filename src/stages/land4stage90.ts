// A rule in the margin (design/stage-90-plan.md): Stage 90, the thirty-seventh of Land 4 (HSK 4).
// Chapter 90A sorts a town rule, a public notice and a personal instruction by who speaks, chapter 90B reads receipts to find the free service
// and asks before taking a blank price as free, and chapter 90C pins two views under the clauses they are about and settles a vote without applause.
import { sfx } from '../audio';
import { lineOf } from '../content/content';
import { PARTS, wonCard } from '../play/cards';
import { mend } from '../play/mend';
import { order as errands, type Errand } from '../play/order';
import { V, g, solved, to, type Step, type Target } from '../play/play';
import { clearCloth, spread, type Guest, type Thing } from '../world/picnic';
import { burst, clearProps } from '../world/scene';
import { craft, fresh, impostor, lies, poof, show, teach } from './feast';
import { counted, one, readTo, told } from './journey';
import { filling, type Spot, type Told } from './land3stage47';
import { at, beside, readable } from './lost';
import { hour, onMeadow, place, put, tell, tomorrow } from './picnic';
import { halves } from './school';
import { ROOM, shine, thing } from './shop';
import { FOUR, hearFour, type Call, type Row } from './stop';

/** The new words of the three chapters (20 HSK 4 entries). */
export const MARGIN_A = ['法律', '法', '律师', '公共', '规定', '管理', '管'];
export const MARGIN_B = ['单位', '费', '费用', '收费', '免费', '拒绝', '接受'];
export const MARGIN_C = ['反对', '支持', '尊重', '看法', '对于', '不满'];

type Both = ReturnType<typeof V>;
const LAWYER = V('Luật sư của làng', 'The village lawyer'), COURIER = V('Người đưa thư', 'The courier');

/** In the office where the village keeps its rules. */
const chambers = (s: Step): Step => { const { enter } = s; return at('office')(Object.assign(s, { enter: () => { hour(.3); enter?.(); } })); };
/** Somebody else than the one who stands there is heard. */
const heard = (who: Both, s: Step): Step => Object.assign(s, { name: () => who });
type Put = (x: number, z: number, more?: Partial<Guest>) => void;
const lawyer: Put = (x, z, more = {}) => put('lawyer', x, z, more), courier: Put = (x, z, more = {}) => put('courier', x, z, more), pig: Put = (x, z, more = {}) => put('pigsy', x, z, more);
/** Shows one thing alone while a character is taught. */
const alone = (what: Thing, size = 1.05) => (): void => { clearCloth(); show(what, 0, -2, size); shine(); };
/** What a chapter's orders do: somebody is glad when it is right, and Pigsy sits down with a wrong prop when it is not. */
const acts = (glad: Put, turn: () => number, good: readonly Thing[]) => (right: boolean): void => {
  clearCloth(); if (right) glad(-1.6, .3, { r: .4, mood: 'cheer' }); else pig(-1.5, .3, { r: .3, mood: 'sad' });
  show(right ? good[turn()] : 'gbbow', 1.2, 0, .9); poof(right);
};
/** A jar with a question mark stands among the things to listen for: nobody speaks of it. */
const spare = (i: number): Row[string] => one(i, 'bmspare', 'Cái lọ có dấu hỏi. Không ai nhắc tới nó.', 'A jar with a question mark. Nobody spoke of it.', .9);
const FIND = V('Nghe rồi tìm đúng hình', 'Listen and find the picture'), THIS = V('Hình này', 'This one'), MORE = V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.');
const GO = V('Đọc rồi tới đúng hình', 'Read and go there'), HERE = V('Đặt ở đây', 'Put it here');
const GOLD = [0xffc23a, 0xfff1cf, 0xff8a2a];

/** A step where a board is chosen. It asks for no word, so it counts for none. A board with no `no` is right, and several may be. */
const choose = (o: { name: Both; label: Both; button: Both; next: string; say: Both; after: Both; over: Thing; boards: readonly { id: string; what: Thing; no?: Both }[]; found?: Thing; key: string; who: Put }): Step => ({
  who: 'villager', name: () => o.name, label: o.label, next: o.next, apart: true, watch: () => FOUR, say: o.say, after: o.after,
  get line() { return lineOf(o.key); },
  enter: () => { clearCloth(); clearProps(); spread.set(o.over, { x: 0, z: -3.2, y: 1.7, size: 1 }); o.boards.forEach((b, i) => show(b.what, (i - 1) * 2.8, -.7, .92)); place(2.8, 4.8); },
  go: (): Target[] => o.boards.map((b, i): Target => ({ x: (i - 1) * 2.8, z: 1.1, reach: 1.3, y: 3.4, id: b.id, button: o.button, ...b.no
    ? { no: b.no }
    : { act: () => { clearCloth(); show(o.found ?? b.what, 0, -1.9, 1.1); o.who(-3.4, -1.3, { r: .4, mood: 'cheer' }); burst(0, 2, -1.2, 34, GOLD); solved(lineOf(o.key)); } } })),
});

// ---- Chapter 90A: Who sets the rule ---------------------------------------------------------------------------------------------------------
const FOUR_A: Row = {
  law: one(0, 'mqlaw', 'Một cuốn luật dày và cái cân công lý: 遵守法律.', 'A thick law book and the scales of justice: 遵守法律.', .9),
  box: one(1, 'mqbox', 'Một người toát mồ hôi bên cái thùng quá nặng: 没法搬动.', 'Somebody sweats beside a box too heavy to move: 没法搬动.', .9),
  lawyer: one(2, 'mqlawyer', 'Một người mặc vest cầm tờ hợp đồng: 问问律师.', 'Somebody in a suit holds a contract: 问问律师.', .9),
  public: one(3, 'mqpublic', 'Toà nhà chung và người ra hiệu nói khẽ: 公共场所.', 'A public building, and somebody who asks for quiet: 公共场所.', .9),
};
const LINE_A = {
  law: V('每个公民都应该遵守法律: PHÁP LUẬT.', '每个公民都应该遵守法律: the LAW.'),
  box: V('我一个人没法搬动: không CÁCH nào khiêng nổi.', '我一个人没法搬动: no WAY to move it.'),
  lawyer: V('遇到合同问题最好先问问律师: LUẬT SƯ.', '遇到合同问题最好先问问律师: a LAWYER.'),
  public: V('在公共场所请大家小声说话: nơi CÔNG CỘNG.', '在公共场所请大家小声说话: PUBLIC places.'),
  rules: V('学校规定学生不能在教室吃东西: QUY ĐỊNH.', '学校规定学生不能在教室吃东西: the school RULES it.'),
  time: V('学会管理时间对学生很重要: QUẢN LÝ thời gian.', '学会管理时间对学生很重要: to MANAGE time.'),
  strict: V('爸爸妈妈对我的学习管得很严: QUẢN rất nghiêm.', '爸爸妈妈对我的学习管得很严: they KEEP a strict eye.'),
};
const CALLS_A: Call[] = [
  { need: 'lawyer', words: ['律师'], short: 'rv_s90_lawyer', full: 'rv_s90_lawyer_not', meant: LINE_A.lawyer },
  { need: 'law', words: ['法律'], short: 'rv_s90_law', full: 'rv_s90_law_not', meant: LINE_A.law },
  { need: 'public', words: ['公共'], short: 'rv_s90_public', full: 'rv_s90_public_not', meant: LINE_A.public },
  { need: 'box', words: ['法'], short: 'rv_s90_box', full: 'rv_s90_box_not', meant: LINE_A.box },
];
const SPOTS_A: Row = {
  rules: one(0, 'mqrules', 'Cổng trường và tấm bảng gạch chéo bát đồ ăn: 学校规定.', 'A school, and a board that crosses out a bowl of food: 学校规定.', .9),
  spare: spare(1),
  time: one(2, 'mqtime', 'Đồng hồ và tờ lịch chia giờ: 管理时间.', 'A clock and a timetable: 管理时间.', .9),
  strict: one(3, 'mqstrict', 'Người mẹ giơ ngón tay, đứa trẻ ngồi học: 管得很严.', 'A mother raises a finger while a child studies: 管得很严.', .9),
};
const SPOT_CALLS_A: Call[] = [
  { need: 'time', words: ['管理'], short: 'rv_s90_time', full: 'rv_s90_time_not', meant: LINE_A.time },
  { need: 'strict', words: ['管'], short: 'rv_s90_strict', full: 'rv_s90_strict_not', meant: LINE_A.strict },
  { need: 'rules', words: ['规定'], short: 'rv_s90_rules', full: 'rv_s90_rules_not', meant: LINE_A.rules },
];

let turnA = 0;
const askA = (): void => { lawyer(-3.6, .2, { r: .4, mood: turnA === 0 ? 'wave' : '' }); show((['mqlaw', 'mqtime', 'mqpublic'] as const)[turnA] ?? 'mqpublic', 3.6, -.3, .7); };
const doA = acts(lawyer, () => turnA, ['mqlaw', 'mqtime', 'mqpublic']);
const actA = (_: string[], right: boolean): void => { doA(right); if (right) turnA++; };
const ASKS_A: Errand[] = [
  { slots: [['大家都要', '小狗都要'], ['遵守', '吃掉'], ['这条法律', '这条鱼']], want: ['大家都要', '遵守', '这条法律'], about: ['大家', '要', '法律'], line: lineOf('rv_s90_ask_law'), does: actA,
    say: V('Nhắc cả làng: MỌI NGƯỜI ĐỀU PHẢI TUÂN THEO ĐIỀU LUẬT NÀY.', 'Tell the village: EVERYBODY MUST OBEY THIS LAW.'), said: V('Đúng! Ai nấy gật đầu. Giờ nhắc chuyện giờ giấc.', 'Right! Everybody nods. Now about time.'),
    gag: got => told(got.join(''), `${{ 大家都要: 'Mọi người đều phải', 小狗都要: 'Chó con đều phải' }[got[0]]} ${{ 遵守: 'tuân theo', 吃掉: 'ăn hết' }[got[1]]} ${{ 这条法律: 'điều luật này', 这条鱼: 'con cá này' }[got[2]]}.`, `${{ 大家都要: 'Everybody must', 小狗都要: 'The puppies must' }[got[0]]} ${{ 遵守: 'obey', 吃掉: 'eat up' }[got[1]]} ${{ 这条法律: 'this law', 这条鱼: 'this fish' }[got[2]]}.`, [
      V('Đàn chó con nghiêm trang họp làng. MỌI NGƯỜI là 大家.', 'The puppies hold a solemn village meeting. EVERYBODY is 大家.'), V('Cuốn luật bị gặm mất một góc. TUÂN THEO là 遵守.', 'A corner of the law book gets chewed off. To OBEY is 遵守.'), V('Cả làng cúi đầu trước con cá. PHÁP LUẬT là 法律.', 'The village bows to a fish. The LAW is 法律.')], got, ['大家都要', '遵守', '这条法律']) },
  { slots: [['请把', '请别把'], ['时间', '面条'], ['管理好', '睡过去']], want: ['请把', '时间', '管理好'], about: ['请', '时间', '管理'], line: lineOf('rv_s90_ask_time'), does: actA,
    say: V('Khuyên Bát Giới: XIN HÃY QUẢN LÝ THỜI GIAN CHO TỐT.', 'Advise Pigsy: PLEASE MANAGE THE TIME WELL.'), said: V('Đúng! Bát Giới nhìn đồng hồ, tỉnh hẳn. Còn một lời dặn.', 'Right! Pigsy looks at the clock and wakes up. One more note.'),
    gag: got => told(got.join(''), `${{ 请把: 'Xin hãy', 请别把: 'Xin đừng' }[got[0]]} ${{ 管理好: 'quản lý tốt', 睡过去: 'ngủ luôn qua' }[got[2]]} ${{ 时间: 'thời gian', 面条: 'mì sợi' }[got[1]]}.`, `${{ 请把: 'Please', 请别把: 'Please do not' }[got[0]]} ${{ 管理好: 'manage', 睡过去: 'sleep through' }[got[2]]} the ${{ 时间: 'time', 面条: 'noodles' }[got[1]]}.`, [
      V('Bát Giới nghe “đừng” là ngả lưng ngủ ngay. XIN HÃY là 请把.', 'Pigsy hears “do not” and lies straight down. PLEASE DO is 请把.'), V('Mì được xếp theo giờ, nguội ngắt. THỜI GIAN là 时间.', 'The noodles are filed by the hour and go cold. TIME is 时间.'), V('Bát Giới ngáy vang cả đêm. QUẢN LÝ là 管理.', 'Pigsy snores all night. To MANAGE is 管理.')], got, ['请把', '时间', '管理好']) },
  { slots: [['在公共场所', '在厨房里'], ['请小声', '请大声'], ['说话', '唱歌']], want: ['在公共场所', '请小声', '说话'], about: ['公共', '小', '说话'], line: lineOf('rv_s90_ask_quiet'), does: actA,
    say: V('Dán lời nhắc: Ở NƠI CÔNG CỘNG XIN NÓI KHẼ.', 'Put up a note: IN PUBLIC PLACES, PLEASE SPEAK SOFTLY.'),
    gag: got => told(got.join(''), `${{ 在公共场所: 'Ở nơi công cộng', 在厨房里: 'Trong bếp' }[got[0]]} ${{ 请小声: 'xin khẽ', 请大声: 'xin thật to' }[got[1]]} ${{ 说话: 'nói', 唱歌: 'hát' }[got[2]]}.`, `${{ 在公共场所: 'In public places', 在厨房里: 'In the kitchen' }[got[0]]} please ${{ 说话: 'speak', 唱歌: 'sing' }[got[2]]} ${{ 请小声: 'softly', 请大声: 'loudly' }[got[1]]}.`, [
      V('Cái nồi nghiêm túc nói khẽ, còn ngoài phố thì ồn như cũ. NƠI CÔNG CỘNG là 公共场所.', 'The pots hush, while the street stays as loud as ever. PUBLIC PLACES is 公共场所.'), V('Cả làng hét đến vỡ cửa kính. KHẼ là 小声.', 'The village shouts the windows out. SOFTLY is 小声.'), V('Bát Giới mở buổi liên hoan ca nhạc giữa phố. NÓI là 说话.', 'Pigsy opens a concert in the street. To SPEAK is 说话.')], got, ['在公共场所', '请小声', '说话']) },
];

type Paper = 'rule' | 'notice' | 'me' | 'lunch';
const PAPERS: Spot<Paper>[] = [
  { k: 'notice', x: -4.2, open: 'mqtonotice', full: 'mqtonoticedone', is: V('Đây là thông báo cho công chúng.', 'This is a notice for the public.') },
  { k: 'lunch', x: -1.4, open: 'mqlunch', full: 'mqlunch', is: V('Đây là tờ gọi cơm trưa của thư ký.', 'This is the clerk’s lunch order.') },
  { k: 'rule', x: 1.4, open: 'mqtorule', full: 'mqtoruledone', is: V('Đây là quy định của làng.', 'This is a rule of the village.') },
  { k: 'me', x: 4.2, open: 'mqtome', full: 'mqtomedone', is: V('Đây là lời dặn riêng cho một người.', 'This is an instruction for one person.') },
];
const FILED: Told<Paper>[] = [
  { need: 'rule', key: 'rv_s90_to_rule', words: ['规定'], meant: V('村里规定：QUY ĐỊNH của làng.', '村里规定：a RULE of the village.'), said: V('Đúng: làng đặt ra, ai cũng theo! Còn hai tờ.', 'Right: the village sets it, and everybody follows! Two papers left.') },
  { need: 'notice', key: 'rv_s90_to_notice', words: ['公共'], meant: V('请大家注意: THÔNG BÁO cho mọi người.', '请大家注意: a NOTICE for everybody.'), said: V('Đúng: nhắn chung cho mọi người! Còn một tờ.', 'Right: a word to everybody! One paper left.') },
  { need: 'me', key: 'rv_s90_to_me', words: ['管'], meant: V('小明，回家以后: lời dặn riêng cho TIỂU MINH.', '小明，回家以后: a word to XIAOMING alone.'), said: V('', '') },
];

const NOTICEBOARD = choose({
  name: COURIER, who: courier, label: V('Tờ nào nên lên bảng?', 'Which paper goes on the board?'), button: V('Dán tờ này', 'Pin this one'), next: 'rv_s90a_pig', key: 'rv_s90_board', over: 'mqmargin',
  say: V('Bát Giới dán nhầm đơn cơm trưa lên bảng thông báo! Tờ nào mới nên ở đó?', 'Pigsy pinned a lunch order on the noticeboard! Which paper belongs there?'),
  after: V('Quy định đã lên bảng. Đơn mì trả lại cho thư ký.', 'The village rule is on the board, and the noodle order goes back to the clerk.'),
  boards: [
    { id: 'lunch', what: 'mqlunch', no: V('Hai bát mì không phải luật của làng! Đói thì gọi ở quán.', 'Two bowls of noodles are not village law! Order them at the stall.') },
    { id: 'rule', what: 'mqrulepaper' },
    { id: 'diary', what: 'mqdiary', no: V('Nhật ký riêng mà dán lên bảng thì người viết khóc mất!', 'A private diary on the noticeboard would make its writer cry!') },
  ],
});

const ONE: Record<string, Step> = {
  rv_s90a_intro: chambers(halves(tell({
    who: 'villager', name: () => LAWYER, line: () => 'rv_s90_only', next: 'rv_s90a_teach1', watch: ROOM,
    enter: () => { fresh(); show('mqmargin', -2.3, -3.2, 1); lawyer(.1, -2.6, { r: -.2, mood: 'wave' }); courier(1.8, -2.6, { r: -.4 }); place(4.9, .7); },
    text: () => V('Dưới các con số, thư ký tìm thấy một dòng viết chì: mưa chỉ đến địa chỉ nào trả lời đài. Luật sư thấy một chữ nhỏ chen giữa hai dòng.', 'Under the totals the clerk found a pencilled line: rain goes only to addresses that answer the radio. The lawyer spots a small word squeezed between two lines.'),
  }))),
  rv_s90a_teach1: chambers(teach({
    who: 'sandy', next: 'rv_s90a_signs',
    list: [
      { ch: '法', word: '法', only: PARTS.法, say: V('氵 nước có sẵn. Viết 去 bên phải: 法, phép, cách!', '氵, water, is there. Write 去 on the right: 法, a way, a method, the law!'), does: alone('mqbox') },
      { ch: '律', word: '法律', only: PARTS.律, say: V('彳 có sẵn. Viết phần bên phải, như cây bút chép luật: 律. 法 + 律: PHÁP LUẬT!', '彳 is there. Write the right side, like a brush that copies the rules: 律. 法 + 律: the LAW!'), does: alone('mqlaw') },
      { ch: '师', word: '律师', only: PARTS.师, say: V('Phần bên trái có sẵn. Viết phần bên phải: 师, thầy. 律 + 师: LUẬT SƯ!', 'The left is there. Write the right side: 师, a master. 律 + 师: a LAWYER!'), does: alone('mqlawyer') },
      { ch: '共', word: '公共', only: PARTS.共, say: V('Phần trên có sẵn. Viết hai nét dưới: 共, chung. 公 + 共: CÔNG CỘNG!', 'The top is there. Write the two strokes below: 共, shared. 公 + 共: PUBLIC!'), does: alone('mqpublic') },
    ],
    after: V('律师 biết 法律, và 公共 thì của chung.', 'A 律师 knows the 法律, and 公共 belongs to everybody.'),
  })),
  rv_s90a_signs: chambers(impostor({
    who: 'sandy', words: ['法律', '法', '律师', '公共', '减少', '科学'], next: 'rv_s90a_hear1',
    say: V('Thư ký dán nhãn hồ sơ lộn xộn, mỗi lượt sai một cái. Cái nào?', 'The clerk’s file labels are muddled, and each time one is wrong. Which one?'),
    after: V('Hồ sơ đúng nhãn rồi. Giờ nghe luật sư nhé!', 'The files are labelled. Now listen to the lawyer!'),
    rounds: [
      { said: V('Đúng! Sách dày với cái cân là 法律. Thêm lượt nữa.', 'Right! The thick book with scales is 法律. Once more.'), stands: [
        { hz: '律师', under: thing('mqlawyer', .9), no: V('Người cầm hợp đồng: 律师 đúng rồi.', 'Somebody with a contract: 律师 is right.'), words: ['律师'] },
        { hz: '科学', under: thing('mqlaw', .9), lies: true, truth: '法律', words: ['科学', '法律'] },
        { hz: '公共', under: thing('mqpublic', .9), no: V('Toà nhà chung cho mọi người: 公共 đúng rồi.', 'A building for everybody: 公共 is right.'), words: ['公共'] },
      ] },
      { said: V('Đúng! Người cầm hợp đồng là 律师. Lượt cuối.', 'Right! The one with a contract is a 律师. Last one.'), stands: [
        { hz: '法律', under: thing('mqlaw', .9), no: V('Cuốn luật và cái cân: 法律 đúng rồi.', 'A law book and scales: 法律 is right.'), words: ['法律'] },
        { hz: '减少', under: thing('mqlawyer', .9), lies: true, truth: '律师', words: ['减少', '律师'] },
        { hz: '法', under: thing('mqbox', .9), no: V('Không có cách nào khiêng: 法 đúng rồi.', 'No way to move it: 法 is right.'), words: ['法'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '公共', under: thing('mqbox', .9), lies: true, truth: '法', words: ['公共', '法'] },
        { hz: '律师', under: thing('mqlawyer', .9), no: V('Người mặc vest giữ hợp đồng: 律师 đúng rồi.', 'A suit and a contract: 律师 is right.'), words: ['律师'] },
        { hz: '法律', under: thing('mqlaw', .9), no: V('Cái cân công lý: 法律 đúng rồi.', 'The scales of justice: 法律 is right.'), words: ['法律'] },
      ] },
    ],
  })),
  rv_s90a_hear1: chambers(heard(LAWYER, hearFour({
    row: FOUR_A, calls: CALLS_A, next: 'rv_s90a_ink1', name: () => LAWYER, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Luật sư đọc từng câu trong sổ. Nghe rồi tới đúng hình!', 'The lawyer reads out of the book. Listen, and go to the right picture!'),
    after: V('Bốn câu, bốn hình, bạn nghe ra hết!', 'Four lines and four pictures, and you heard them all!'),
  }))),
  rv_s90a_ink1: chambers(mend({
    who: 'tripitaka', words: ['法律', '法', '律师', '公共'], trace: true, hide: true, next: 'rv_s90a_teach2',
    get only() { return { 律: PARTS.律, 法: PARTS.法, 师: PARTS.师, 共: PARTS.共 }; },
    holes: [
      { hz: '法律', at: 1, caption: V('pháp luật', 'the law'), line: '法律' },
      { hz: '法', at: 0, caption: V('cách', 'a way'), line: '法' },
      { hz: '律师', at: 1, caption: V('luật sư', 'a lawyer'), line: '律师' },
      { hz: '公共', at: 1, caption: V('công cộng', 'public'), line: '公共' },
    ],
    say: i => [V('Chữ trong sổ luật bị mờ! “PHÁP LUẬT”: chữ cuối, 律.', 'The law book has faded! “THE LAW”: the last character, 律.'), V('“CÁCH”: 法.', '“A WAY”: 法.'), V('“LUẬT SƯ”: chữ cuối, 师.', '“A LAWYER”: the last character, 师.'), V('“CÔNG CỘNG”: chữ cuối, 共.', '“PUBLIC”: the last character, 共.')][i],
    after: V('Sổ luật rõ rồi. Còn ai quản các việc trong làng?', 'The book is clear. But who runs things in the village?'),
  })),
  rv_s90a_teach2: chambers(teach({
    who: 'tripitaka', next: 'rv_s90a_read',
    list: [
      { ch: '规', word: '规定', only: PARTS.规, say: V('夫 bên trái có sẵn. Viết 见 bên phải: 规. 规 + 定: QUY ĐỊNH!', '夫 on the left is there. Write 见 on the right: 规. 规 + 定: a REGULATION!'), does: alone('mqrules') },
      { ch: '理', word: '管理', only: PARTS.理, say: V('王 ngọc có sẵn. Viết 里 bên phải: 理, sắp xếp. 管 + 理: QUẢN LÝ!', '王, jade, is there. Write 里 on the right: 理, to set in order. 管 + 理: to MANAGE!'), does: alone('mqtime') },
      { ch: '管', word: '管', only: PARTS.管, say: V('⺮ tre có sẵn. Viết 官 ở dưới: 管, trông nom, QUẢN!', '⺮, bamboo, is there. Write 官 below: 管, to look after, to CONTROL!'), does: alone('mqstrict') },
    ],
    after: V('规定 đặt ra, 管理 làm theo, còn ai lười thì có người 管.', 'A 规定 is set, 管理 carries it out, and somebody will 管 the lazy.'),
  })),
  rv_s90a_read: chambers(readTo({
    who: 'sandy', name: V('Giấy dán ở văn phòng', 'Notes in the office'), label: GO, button: HERE, words: ['规定', '管理', '管'], row: SPOTS_A, next: 'rv_s90a_hear2',
    say: V('Ba mẩu giấy dán trên tường. Đọc từng mẩu: nó nói về hình nào?', 'Three notes are stuck on the wall. Read each one: which picture is it about?'),
    after: V('Ba mẩu giấy về đúng chỗ rồi!', 'All three notes are in their places!'),
    notices: [
      { line: 'rv_s90_rules', words: ['规定'], need: 'rules', meant: LINE_A.rules, said: V('Đúng: trường đặt quy định! Mẩu tiếp theo.', 'Right: the school sets the rule! Next note.') },
      { line: 'rv_s90_time', words: ['管理'], need: 'time', meant: LINE_A.time, said: V('Đúng: xếp giờ giấc cho ổn! Còn một mẩu.', 'Right: the hours are set in order! One left.') },
      { line: 'rv_s90_strict', words: ['管'], need: 'strict', meant: LINE_A.strict, said: V('', '') },
    ],
  })),
  rv_s90a_hear2: chambers(heard(COURIER, hearFour({
    row: SPOTS_A, calls: SPOT_CALLS_A, next: 'rv_s90a_say', name: () => COURIER, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Người đưa thư đọc các dòng ghi kèm. Nghe rồi tới đúng hình!', 'The courier reads the notes that came with the file. Listen, and go to the right picture!'),
    after: V('Dòng nào cũng có hình của nó.', 'Every note has its picture.'),
  }))),
  rv_s90a_say: chambers(counted(() => { turnA = 0; }, errands(beside(askA), {
    who: 'wukong', words: ['大家', '要', '法律', '请', '时间', '管理', '公共', '小', '说话'], whole: true, next: 'rv_s90a_ink2',
    after: V('Luật được nhắc, giờ giấc đã xếp, lời nhắc đã dán.', 'The law is told, the hours are set, and the note is up.'), rounds: ASKS_A,
  }))),
  rv_s90a_ink2: chambers(mend({
    who: 'tripitaka', words: ['规定', '管理', '管', '公共'], hide: true, next: 'rv_s90a_sort',
    get only() { return { 规: PARTS.规, 理: PARTS.理, 管: PARTS.管, 共: PARTS.共 }; },
    holes: [
      { hz: '规定', at: 0, caption: V('quy định', 'a regulation'), line: '规定' },
      { hz: '管理', at: 1, caption: V('quản lý', 'to manage'), line: '管理' },
      { hz: '管', at: 0, caption: V('quản, trông nom', 'to control'), line: '管' },
      { hz: '公共', at: 1, caption: V('công cộng', 'public'), line: '公共' },
    ],
    say: i => [V('Viết đầu đề hồ sơ từ trí nhớ! “QUY ĐỊNH”: chữ đầu, 规.', 'Write the headings of the files from memory! “A REGULATION”: the first character, 规.'), V('“QUẢN LÝ”: chữ cuối, 理.', '“TO MANAGE”: the last character, 理.'), V('“QUẢN”: 管.', '“TO CONTROL”: 管.'), V('“CÔNG CỘNG”: chữ cuối, 共.', '“PUBLIC”: the last character, 共.')][i],
    after: V('Đầu đề đủ rồi. Giờ xếp giấy tờ theo người nói!', 'The headings are done. Now sort the papers by who is speaking!'),
  })),
  rv_s90a_sort: chambers(heard(LAWYER, filling(PAPERS, FILED, {
    label: V('Nghe rồi tìm đúng ngăn', 'Listen and find the tray'), words: ['规定', '公共', '管'], next: 'rv_s90a_board', button: V('Xếp vào đây', 'File it here'), slip: 'gbbow',
    say: V('Luật sư đọc từng tờ giấy. Ai đang nói: làng, thông báo chung, hay lời dặn riêng?', 'The lawyer reads each paper. Who is speaking: the village, a public notice, or a word to one person?'),
    oops: V('Bát Giới xếp nhầm ngăn, tờ giấy bay ra kèm cái nơ. Nghe lại nhé.', 'Pigsy files it wrong, and the tray spits out a bow. Listen again.'), after: V('Ba tờ, ba người nói, đâu ra đấy.', 'Three papers, three voices, all in order.'),
  }))),
  rv_s90a_board: chambers(NOTICEBOARD),
  rv_s90a_pig: chambers(readable(lies({
    words: ['法律', '律师', '公共', '规定'], next: 'rv_s90a_end',
    say: V('Bát Giới đóng vai quan toà. Khớp thì tới 对, không khớp thì tới 不对!', 'Pigsy plays the judge. If it fits, walk to 对. If not, to 不对!'),
    after: V('Quan toà Bát Giới gõ búa, rồi đòi ăn trưa. Luật sư lắc đầu.', 'Judge Pigsy bangs the gavel and asks for lunch. The lawyer shakes their head.'),
    rounds: [
      { line: lineOf('rv_s90_lawyer'), honest: true, words: ['律师'], no: V('Người cầm hợp đồng: 问问律师 nói đúng!', 'Somebody with a contract: 问问律师 is true!'), scene: () => show('mqlawyer', 1.4, .1, .95) },
      { line: lineOf('rv_s90_public'), honest: false, words: ['公共'], no: V('Đây là thùng nặng, chẳng phải nơi công cộng!', 'That is a heavy box, and no public place!'), scene: () => show('mqbox', 1.4, .1, .95) },
      { line: lineOf('rv_s90_law'), honest: false, words: ['法律'], no: V('Đây là đồng hồ và lịch, không nói gì về luật!', 'That is a clock and a timetable, and says nothing of the law!'), scene: () => show('mqtime', 1.4, .1, .95) },
      { line: lineOf('rv_s90_rules'), honest: true, words: ['规定'], no: V('Bảng cấm ăn trong lớp: 学校规定 nói đúng!', 'A board against food in class: 学校规定 is true!'), scene: () => show('mqrules', 1.4, .1, .95) },
    ],
  }))),
  rv_s90a_end: chambers({
    who: 'wukong', read: true, apart: true, next: 'rv_s90b_intro', watch: () => ROOM, card: () => wonCard(MARGIN_A, g),
    enter: () => { show('mqtorule', -2.2, -3.2, 1.1); lawyer(-.1, -2.7, { r: .2, mood: 'cheer' }); courier(1.8, -2.6, { r: -.4, mood: 'cheer' }); place(4.9, .6); tomorrow(...MARGIN_A); sfx.win(); },
    say: V('公共规定找到了: đã tách ra đâu là quy định chung. Nhưng chữ chen giữa hai dòng nói gì? Nghỉ ở đây hay đi tiếp?', '公共规定找到了: the public rule is set apart. But what does the squeezed word say? Rest here, or go on?'),
  }),
};

// ---- Chapter 90B: The price of a reply ------------------------------------------------------------------------------------------------------
const FOUR_B: Row = {
  work: one(0, 'mqwork', 'Toà nhà cao nhiều cửa sổ, một người xách cặp đến: 很大的单位.', 'A tall office, and somebody arrives with a case: 很大的单位.', .9),
  slow: one(1, 'mqslow', 'Đồng hồ quay mãi, đường đi ngoằn ngoèo: 太费时间了.', 'A clock that runs on, and a long winding way: 太费时间了.', .9),
  travel: one(2, 'mqtravel', 'Xe buýt du lịch và vài đồng xu: 交通费用.', 'A tour bus and a few coins: 交通费用.', .9),
  park: one(3, 'mqpark', 'Bãi đỗ xe dưới trăng, giá ¥0: 晚上不收费.', 'A car park under the moon that asks ¥0: 晚上不收费.', .9),
};
const LINE_B = {
  work: V('他在一家很大的单位工作: CƠ QUAN lớn.', '他在一家很大的单位工作: a large ORGANISATION.'),
  slow: V('这样做太费时间了: TỐN thời gian.', '这样做太费时间了: it TAKES too much time.'),
  travel: V('这次旅行的交通费用不算高: CHI PHÍ đi lại.', '这次旅行的交通费用不算高: travel COSTS.'),
  park: V('这个停车场晚上不收费: không THU PHÍ.', '这个停车场晚上不收费: it does not CHARGE.'),
  museum: V('这家博物馆今天免费开放: MIỄN PHÍ.', '这家博物馆今天免费开放: open for FREE.'),
  refuse: V('他礼貌地拒绝了我的邀请: TỪ CHỐI.', '他礼貌地拒绝了我的邀请: he DECLINED.'),
  accept: V('她很高兴地接受了我们的建议: TIẾP NHẬN.', '她很高兴地接受了我们的建议: she ACCEPTED.'),
};
const CALLS_B: Call[] = [
  { need: 'park', words: ['收费'], short: 'rv_s90_park', full: 'rv_s90_park_not', meant: LINE_B.park },
  { need: 'work', words: ['单位'], short: 'rv_s90_work', full: 'rv_s90_work_not', meant: LINE_B.work },
  { need: 'slow', words: ['费'], short: 'rv_s90_slow', full: 'rv_s90_slow_not', meant: LINE_B.slow },
  { need: 'travel', words: ['费用'], short: 'rv_s90_travel', full: 'rv_s90_travel_not', meant: LINE_B.travel },
];
const SPOTS_B: Row = {
  museum: one(0, 'mqmuseum', 'Bảo tàng có cột, tấm vé ghi ¥0: 今天免费开放.', 'A museum with columns, and a ticket that says ¥0: 今天免费开放.', .9),
  refuse: one(1, 'mqrefuse', 'Người này đưa thiệp mời, người kia giơ tay chối: 拒绝了邀请.', 'One holds out an invitation, the other raises a hand: 拒绝了邀请.', .9),
  spare: spare(2),
  accept: one(3, 'mqaccept', 'Hai người trao nhau tờ giấy, có dấu tích: 接受了建议.', 'Two people pass a paper, and there is a tick: 接受了建议.', .9),
};
const SPOT_CALLS_B: Call[] = [
  { need: 'refuse', words: ['拒绝'], short: 'rv_s90_refuse', full: 'rv_s90_refuse_not', meant: LINE_B.refuse },
  { need: 'accept', words: ['接受'], short: 'rv_s90_accept', full: 'rv_s90_accept_not', meant: LINE_B.accept },
  { need: 'museum', words: ['免费'], short: 'rv_s90_museum', full: 'rv_s90_museum_not', meant: LINE_B.museum },
];

let turnB = 0;
const askB = (): void => { courier(-3.6, .2, { r: .4, mood: turnB === 0 ? 'wave' : '' }); show((['mqmuseum', 'mqblank', 'mqrefuse'] as const)[turnB] ?? 'mqrefuse', 3.6, -.3, .7); };
const doB = acts(courier, () => turnB, ['mqmuseum', 'mqskip', 'mqaccept']);
const actB = (_: string[], right: boolean): void => { doB(right); if (right) turnB++; };
const ASKS_B: Errand[] = [
  { slots: [['请问', '再见'], ['这里', '面条'], ['免费吗', '好吃吗']], want: ['请问', '这里', '免费吗'], about: ['请问', '这里', '免费'], line: lineOf('rv_s90_ask_free'), does: actB,
    say: V('Hỏi người trông bảo tàng: XIN HỎI, Ở ĐÂY CÓ MIỄN PHÍ KHÔNG?', 'Ask the keeper of the museum: EXCUSE ME, IS IT FREE HERE?'), said: V('Đúng! Người trông gật đầu. Giờ có một khoản phí lạ.', 'Right! The keeper nods. Now there is an odd charge.'),
    gag: got => told(got.join(''), `${{ 请问: 'Xin hỏi', 再见: 'Tạm biệt' }[got[0]]}, ${{ 这里: 'ở đây', 面条: 'mì sợi' }[got[1]]} ${{ 免费吗: 'có miễn phí không', 好吃吗: 'có ngon không' }[got[2]]}?`, `${{ 请问: 'Excuse me', 再见: 'Goodbye' }[got[0]]}, is ${{ 这里: 'it here', 面条: 'the noodle' }[got[1]]} ${{ 免费吗: 'free', 好吃吗: 'tasty' }[got[2]]}?`, [
      V('Người trông vẫy tay tiễn rồi đóng cửa. XIN HỎI là 请问.', 'The keeper waves you off and shuts the door. EXCUSE ME is 请问.'), V('Người trông chỉ sang quán mì. Ở ĐÂY là 这里.', 'The keeper points at the noodle stall. HERE is 这里.'), V('Người trông nếm thử bức tường. MIỄN PHÍ là 免费.', 'The keeper licks the wall. FREE is 免费.')], got, ['请问', '这里', '免费吗']) },
  { slots: [['我', '鱼'], ['不能接受', '很喜欢'], ['这笔费用', '这顿饭']], want: ['我', '不能接受', '这笔费用'], about: ['我', '接受', '费用'], line: lineOf('rv_s90_ask_no'), does: actB,
    say: V('Có người đòi một khoản vô lý. Nói: TÔI KHÔNG THỂ CHẤP NHẬN KHOẢN PHÍ NÀY.', 'Someone asks for money for nothing. Say: I CANNOT ACCEPT THIS CHARGE.'), said: V('Đúng! Tờ hoá đơn bị gạch. Còn một việc.', 'Right! The bill is struck through. One more thing.'),
    gag: got => told(got.join(''), `${{ 我: 'Tôi', 鱼: 'Con cá' }[got[0]]} ${{ 不能接受: 'không thể chấp nhận', 很喜欢: 'rất thích' }[got[1]]} ${{ 这笔费用: 'khoản phí này', 这顿饭: 'bữa cơm này' }[got[2]]}.`, `${{ 我: 'I', 鱼: 'The fish' }[got[0]]} ${{ 不能接受: 'cannot accept', 很喜欢: 'really likes' }[got[1]]} ${{ 这笔费用: 'this charge', 这顿饭: 'this meal' }[got[2]]}.`, [
      V('Con cá nổi giận trả lại tờ tiền. TÔI là 我.', 'The fish is furious and hands the money back. I is 我.'), V('Người đòi tiền mừng rỡ, thu gấp đôi. CHẤP NHẬN là 接受.', 'The charger is delighted and takes twice as much. To ACCEPT is 接受.'), V('Bát Giới ăn luôn hai bát. KHOẢN PHÍ là 费用.', 'Pigsy eats two bowls at once. A CHARGE is 费用.')], got, ['我', '不能接受', '这笔费用']) },
  { slots: [['我礼貌地', '我大声地'], ['拒绝了', '画了'], ['收费服务', '收费服装']], want: ['我礼貌地', '拒绝了', '收费服务'], about: ['礼貌', '拒绝', '服务'], line: lineOf('rv_s90_ask_decline'), does: actB,
    say: V('Kể lại: TÔI LỊCH SỰ TỪ CHỐI DỊCH VỤ CÓ THU PHÍ.', 'Tell what you did: I POLITELY DECLINED THE SERVICE THAT CHARGES.'),
    gag: got => told(got.join(''), `Tôi ${{ 我礼貌地: 'lịch sự', 我大声地: 'hét to' }[got[0]]} ${{ 拒绝了: 'từ chối', 画了: 'vẽ' }[got[1]]} ${{ 收费服务: 'dịch vụ thu phí', 收费服装: 'bộ quần áo thu phí' }[got[2]]}.`, `I ${{ 我礼貌地: 'politely', 我大声地: 'loudly' }[got[0]]} ${{ 拒绝了: 'declined', 画了: 'drew' }[got[1]]} the ${{ 收费服务: 'paid service', 收费服装: 'paid clothing' }[got[2]]}.`, [
      V('Cả làng giật mình vì tiếng hét. LỊCH SỰ là 礼貌.', 'The village jumps at the shout. POLITE is 礼貌.'), V('Bức tranh dịch vụ rất đẹp, nhưng chưa ai từ chối. TỪ CHỐI là 拒绝.', 'A lovely drawing of the service, but nothing is declined. To DECLINE is 拒绝.'), V('Bộ quần áo thu phí không chịu cởi ra. DỊCH VỤ là 服务.', 'The paid clothes refuse to come off. A SERVICE is 服务.')], got, ['我礼貌地', '拒绝了', '收费服务']) },
];

const FREE = choose({
  name: COURIER, who: courier, label: V('Hoá đơn nào miễn phí?', 'Which receipt is free?'), button: V('Chọn tờ này', 'Choose this one'), next: 'rv_s90b_blank', key: 'rv_s90_this_free', over: 'mqask',
  say: V('Ba tờ hoá đơn. Đọc số tiền: dịch vụ nào không phải trả?', 'Three receipts. Read the amounts: which service costs nothing?'),
  after: V('Dịch vụ miễn phí đã tìm thấy.', 'The free service is found.'),
  boards: [
    { id: 'paid', what: 'mqpaid', no: V('Tờ này ghi ¥5: phải trả tiền, không miễn phí!', 'This one says ¥5: you have to pay, so it is not free!') },
    { id: 'blank', what: 'mqblank', no: V('Chỗ giá để trống. Trống chưa chắc là miễn phí, phải hỏi đã!', 'The price is left empty. Empty is not free: ask first!') },
    { id: 'zero', what: 'mqzero' },
  ],
});
const BLANK = choose({
  name: LAWYER, who: lawyer, label: V('Giá trống thì làm gì?', 'What about the blank price?'), button: V('Làm thế này', 'Do this'), next: 'rv_s90b_pass', key: 'rv_s90_ask_first', over: 'mqblank',
  say: V('Một tờ hoá đơn để trống chỗ giá. Nên làm gì trước khi nhận?', 'One receipt leaves the price empty. What should you do before you accept it?'),
  after: V('Hỏi rõ trước đã. Không đoán giá.', 'Ask first. Never guess a price.'),
  boards: [
    { id: 'take', what: 'mqtake', no: V('Cứ lấy rồi hôm sau người ta đòi ¥50! Phải hỏi giá trước.', 'Take it now, and tomorrow somebody asks ¥50! Ask the price first.') },
    { id: 'ask', what: 'mqask' },
    { id: 'skip', what: 'mqskip', no: V('Bỏ đi luôn thì lỡ nó miễn phí thật. Hỏi một câu là biết.', 'Walk away, and you may miss a free one. One question settles it.') },
  ],
});
const PASS = choose({
  name: COURIER, who: courier, label: V('Trao vé cho ai?', 'Who gets the free pass?'), button: V('Người này', 'This one'), next: 'rv_s90b_change', key: 'rv_s90_give_pass', over: 'mqzero',
  say: V('Có một tấm vé miễn phí. Trao cho người đã từ chối dịch vụ có thu phí.', 'There is one free pass. Give it to the person who declined the paid service.'),
  after: V('Tấm vé đến đúng tay người đã từ chối trả phí.', 'The pass reaches the one who declined to pay.'),
  boards: [
    { id: 'paid', what: 'mqppaid', no: V('Người này đã trả tiền rồi, đâu cần tấm vé này!', 'This one has already paid and needs no pass!') },
    { id: 'took', what: 'mqptook', no: V('Người này đã nhận dịch vụ rồi. Tấm vé dành cho người đã từ chối.', 'This one already has the service. The pass is for the one who declined.') },
    { id: 'declined', what: 'mqpdeclined' },
  ],
});
/** Somebody changed two amounts: the receipts have to be read again. */
const CHANGED = choose({
  name: LAWYER, who: lawyer, label: V('Giờ tờ nào miễn phí?', 'Which one is free now?'), button: V('Chọn tờ này', 'Choose this one'), next: 'rv_s90b_pig', key: 'rv_s90_now_free', over: 'mqask',
  say: V('Ai đó đã sửa số tiền trên hoá đơn. Đọc lại: bây giờ tờ nào miễn phí?', 'Somebody has changed the amounts. Read again: which one is free now?'),
  after: V('Đọc lại mới đúng: số tiền đổi thì câu trả lời đổi.', 'Read it again: when the amount changes, so does the answer.'),
  boards: [
    { id: 'zero', what: 'mqzeronow' },
    { id: 'paid', what: 'mqpaidnow', no: V('Tờ lúc nãy miễn phí giờ đã sửa thành ¥3. Đọc số mới!', 'The one that was free now reads ¥3. Read the new figure!') },
    { id: 'blank', what: 'mqblank', no: V('Tờ này vẫn để trống: chưa biết giá.', 'This one is still blank: nobody knows the price.') },
  ],
});

const TWO: Record<string, Step> = {
  rv_s90b_intro: chambers(halves(tell({
    who: 'villager', name: () => LAWYER, line: () => 'rv_s90_reply_fee', next: 'rv_s90b_teach1', watch: ROOM,
    enter: () => { fresh(); show('mqpaid', -2.3, -3.2, 1); lawyer(.1, -2.6, { r: -.2, mood: 'wave' }); courier(1.8, -2.6, { r: -.4 }); place(4.9, .7); },
    text: () => V('Chữ chen giữa hai dòng làm đổi người phải trả tiền. Người đưa thư lật ba tờ hoá đơn.', 'The squeezed word changes who has to pay. The courier lays out three receipts.'),
  }))),
  rv_s90b_teach1: chambers(teach({
    who: 'sandy', next: 'rv_s90b_signs',
    list: [
      { ch: '单', word: '单位', say: V('Hai chấm trên đầu, rồi cái ô và một nét dọc: 单, đơn. 单 + 位 chỗ: CƠ QUAN!', 'Two dots on top, then a box and a stroke down: 单, single. 单 + 位, a place: a WORKPLACE!'), does: alone('mqwork') },
      { ch: '费', word: '费', only: PARTS.费, say: V('弗 có sẵn. Viết 贝 con sò làm tiền ở dưới: 费, PHÍ!', '弗 is there. Write 贝, a shell for money, below: 费, a FEE!'), does: alone('mqslow') },
      { ch: '用', word: '费用', say: V('Cái thùng có khung: 用, dùng. 费 + 用: CHI PHÍ!', 'A frame with bars: 用, to use. 费 + 用: EXPENSES!'), does: alone('mqtravel') },
      { ch: '收', word: '收费', only: PARTS.收, say: V('丩 bên trái có sẵn. Viết 攵 bên phải: 收, thu. 收 + 费: THU PHÍ!', '丩 on the left is there. Write 攵 on the right: 收, to collect. 收 + 费: to CHARGE!'), does: alone('mqpark') },
    ],
    after: V('单位 tính 费用, còn có 收费 thì phải trả.', 'A 单位 counts its 费用, and where they 收费 you pay.'),
  })),
  rv_s90b_signs: chambers(impostor({
    who: 'sandy', words: ['单位', '费', '费用', '收费', '公共', '科学'], next: 'rv_s90b_hear1',
    say: V('Bát Giới dán nhãn lên sổ thu chi, mỗi lượt sai một cái. Cái nào?', 'Pigsy has labelled the account book, and each time one is wrong. Which one?'),
    after: V('Sổ thu chi đúng rồi. Giờ nghe nhé!', 'The accounts are right. Now listen!'),
    rounds: [
      { said: V('Đúng! Toà nhà làm việc là 单位. Thêm lượt nữa.', 'Right! The office where people work is a 单位. Once more.'), stands: [
        { hz: '费', under: thing('mqslow', .9), no: V('Mất bao nhiêu thời giờ: 费 đúng rồi.', 'So much time gone: 费 is right.'), words: ['费'] },
        { hz: '公共', under: thing('mqwork', .9), lies: true, truth: '单位', words: ['公共', '单位'] },
        { hz: '费用', under: thing('mqtravel', .9), no: V('Xu cho chuyến đi: 费用 đúng rồi.', 'Coins for the trip: 费用 is right.'), words: ['费用'] },
      ] },
      { said: V('Đúng! Đi xe mất tiền là 费用. Lượt cuối.', 'Right! What a trip costs: 费用. Last one.'), stands: [
        { hz: '单位', under: thing('mqwork', .9), no: V('Toà nhà đầy bàn làm việc: 单位 đúng rồi.', 'A building full of desks: 单位 is right.'), words: ['单位'] },
        { hz: '科学', under: thing('mqtravel', .9), lies: true, truth: '费用', words: ['科学', '费用'] },
        { hz: '收费', under: thing('mqpark', .9), no: V('Bãi xe không lấy tiền tối nay: 收费 đúng rồi.', 'The car park takes nothing at night: 收费 is right.'), words: ['收费'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '单位', under: thing('mqslow', .9), lies: true, truth: '费', words: ['单位', '费'] },
        { hz: '费用', under: thing('mqtravel', .9), no: V('Tiền đi lại: 费用 đúng rồi.', 'The cost of travel: 费用 is right.'), words: ['费用'] },
        { hz: '收费', under: thing('mqpark', .9), no: V('Cái bảng của bãi xe: 收费 đúng rồi.', 'The sign of the car park: 收费 is right.'), words: ['收费'] },
      ] },
    ],
  })),
  rv_s90b_hear1: chambers(heard(COURIER, hearFour({
    row: FOUR_B, calls: CALLS_B, next: 'rv_s90b_ink1', name: () => COURIER, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Người đưa thư đọc các ghi chú về tiền. Nghe rồi tới đúng hình!', 'The courier reads out the notes about money. Listen, and go to the right picture!'),
    after: V('Ghi chú nào cũng có chỗ.', 'Every note has its place.'),
  }))),
  rv_s90b_ink1: chambers(mend({
    who: 'tripitaka', words: ['单位', '费', '费用', '收费'], trace: true, hide: true, next: 'rv_s90b_teach2',
    get only() { return { 费: PARTS.费, 收: PARTS.收 }; },
    holes: [
      { hz: '单位', at: 0, caption: V('cơ quan', 'a workplace'), line: '单位' },
      { hz: '费', at: 0, caption: V('phí, tốn', 'a fee'), line: '费' },
      { hz: '费用', at: 1, caption: V('chi phí', 'expenses'), line: '费用' },
      { hz: '收费', at: 0, caption: V('thu phí', 'to charge'), line: '收费' },
    ],
    say: i => [V('Mực loang trên sổ! “CƠ QUAN”: chữ đầu, 单.', 'Ink has run on the accounts! “A WORKPLACE”: the first character, 单.'), V('“PHÍ”: 费.', '“A FEE”: 费.'), V('“CHI PHÍ”: chữ cuối, 用.', '“EXPENSES”: the last character, 用.'), V('“THU PHÍ”: chữ đầu, 收.', '“TO CHARGE”: the first character, 收.')][i],
    after: V('Sổ sạch mực. Còn chuyện miễn phí và từ chối.', 'The accounts are clean. Now, free things and refusals.'),
  })),
  rv_s90b_teach2: chambers(teach({
    who: 'tripitaka', next: 'rv_s90b_read',
    list: [
      { ch: '免', word: '免费', say: V('Con thỏ thiếu cái chấm: 免, được miễn. 免 + 费: MIỄN PHÍ!', 'A rabbit 兔 without its dot: 免, excused. 免 + 费: FREE!'), does: alone('mqmuseum') },
      { ch: '拒', word: '拒绝', only: PARTS.拒, say: V('扌 tay có sẵn. Viết 巨 bên phải: 拒, đẩy ra. 拒 + 绝: TỪ CHỐI!', '扌, a hand, is there. Write 巨 on the right: 拒, to push away. 拒 + 绝: to REFUSE!'), does: alone('mqrefuse') },
      { ch: '接', word: '接受', only: PARTS.接, say: V('妾 bên phải có sẵn. Viết bộ tay 扌 bên trái: 接, đón lấy. 接 + 受: TIẾP NHẬN!', '妾 on the right is there. Write the hand, 扌, on the left: 接, to take. 接 + 受: to ACCEPT!'), does: alone('mqaccept') },
    ],
    after: V('免费 thì 接受, còn phí vô lý thì 拒绝.', '接受 what is 免费, and 拒绝 a charge for nothing.'),
  })),
  rv_s90b_read: chambers(readTo({
    who: 'sandy', name: V('Phiếu ghim trên quầy', 'Slips on the counter'), label: GO, button: HERE, words: ['免费', '拒绝', '接受'], row: SPOTS_B, next: 'rv_s90b_hear2',
    say: V('Ba phiếu ghim trên quầy. Đọc từng phiếu: nó nói về hình nào?', 'Three slips are pinned on the counter. Read each one: which picture is it about?'),
    after: V('Ba phiếu, ba hình.', 'Three slips, three pictures.'),
    notices: [
      { line: 'rv_s90_museum', words: ['免费'], need: 'museum', meant: LINE_B.museum, said: V('Đúng: vé ¥0! Phiếu tiếp theo.', 'Right: a ¥0 ticket! Next slip.') },
      { line: 'rv_s90_refuse', words: ['拒绝'], need: 'refuse', meant: LINE_B.refuse, said: V('Đúng: lắc đầu lịch sự! Còn một phiếu.', 'Right: a polite no! One left.') },
      { line: 'rv_s90_accept', words: ['接受'], need: 'accept', meant: LINE_B.accept, said: V('', '') },
    ],
  })),
  rv_s90b_hear2: chambers(heard(LAWYER, hearFour({
    row: SPOTS_B, calls: SPOT_CALLS_B, next: 'rv_s90b_say', name: () => LAWYER, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Luật sư nhắc lại ba câu chuyện ở quầy. Nghe rồi tới đúng hình!', 'The lawyer retells what happened at the counter. Listen, and go to the right picture!'),
    after: V('Ai nhận, ai chối, bạn nghe ra cả.', 'You heard who accepted and who declined.'),
  }))),
  rv_s90b_say: chambers(counted(() => { turnB = 0; }, errands(beside(askB), {
    who: 'wukong', words: ['请问', '这里', '免费', '我', '接受', '费用', '礼貌', '拒绝', '服务'], whole: true, next: 'rv_s90b_ink2',
    after: V('Đã hỏi giá, đã từ chối khoản vô lý.', 'The price is asked, and the odd charge is refused.'), rounds: ASKS_B,
  }))),
  rv_s90b_ink2: chambers(mend({
    who: 'tripitaka', words: ['免费', '拒绝', '接受', '单位'], hide: true, next: 'rv_s90b_free',
    get only() { return { 拒: PARTS.拒, 接: PARTS.接 }; },
    holes: [
      { hz: '免费', at: 0, caption: V('miễn phí', 'free'), line: '免费' },
      { hz: '拒绝', at: 0, caption: V('từ chối', 'to refuse'), line: '拒绝' },
      { hz: '接受', at: 0, caption: V('tiếp nhận', 'to accept'), line: '接受' },
      { hz: '单位', at: 0, caption: V('cơ quan', 'a workplace'), line: '单位' },
    ],
    say: i => [V('Viết bảng treo ở quầy từ trí nhớ! “MIỄN PHÍ”: chữ đầu, 免.', 'Write the signs at the counter from memory! “FREE”: the first character, 免.'), V('“TỪ CHỐI”: chữ đầu, 拒.', '“TO REFUSE”: the first character, 拒.'), V('“TIẾP NHẬN”: chữ đầu, 接.', '“TO ACCEPT”: the first character, 接.'), V('“CƠ QUAN”: chữ đầu, 单.', '“A WORKPLACE”: the first character, 单.')][i],
    after: V('Bảng treo đủ. Giờ đọc ba tờ hoá đơn!', 'The signs are up. Now read the three receipts!'),
  })),
  rv_s90b_free: chambers(FREE),
  rv_s90b_blank: chambers(BLANK),
  rv_s90b_pass: chambers(PASS),
  rv_s90b_change: chambers(CHANGED),
  rv_s90b_pig: chambers(readable(lies({
    words: ['费用', '收费', '免费', '接受'], next: 'rv_s90b_end',
    say: V('Bát Giới làm thủ quỹ. Khớp thì tới 对, không khớp thì tới 不对!', 'Pigsy is the cashier. If it fits, walk to 对. If not, to 不对!'),
    after: V('Thủ quỹ Bát Giới giấu tiền trong bánh bao. Người đưa thư lấy lại.', 'Cashier Pigsy hides the money in a bun. The courier takes it back.'),
    rounds: [
      { line: lineOf('rv_s90_travel'), honest: true, words: ['费用'], no: V('Xe du lịch và xu: 交通费用 nói đúng!', 'A tour bus and coins: 交通费用 is true!'), scene: () => show('mqtravel', 1.4, .1, .95) },
      { line: lineOf('rv_s90_park'), honest: false, words: ['收费'], no: V('Đây là thư mời bị từ chối, không phải bãi đỗ xe!', 'That is an invitation turned down, not a car park!'), scene: () => show('mqrefuse', 1.4, .1, .95) },
      { line: lineOf('rv_s90_museum'), honest: false, words: ['免费'], no: V('Đây là toà nhà văn phòng, không phải bảo tàng!', 'That is an office block, not a museum!'), scene: () => show('mqwork', 1.4, .1, .95) },
      { line: lineOf('rv_s90_accept'), honest: true, words: ['接受'], no: V('Trao tay tờ giấy, có dấu tích: 接受 nói đúng!', 'A paper passed over, and a tick: 接受 is true!'), scene: () => show('mqaccept', 1.4, .1, .95) },
    ],
  }))),
  rv_s90b_end: chambers({
    who: 'wukong', read: true, apart: true, next: 'rv_s90c_intro', watch: () => ROOM, card: () => wonCard(MARGIN_B, g),
    enter: () => { show('mqzero', -2.2, -3.2, 1.1); lawyer(-.1, -2.7, { r: .2, mood: 'cheer' }); courier(1.8, -2.6, { r: -.4, mood: 'cheer' }); place(4.9, .6); tomorrow(...MARGIN_B); sfx.win(); },
    say: V('免费的办法找到了: đã tìm ra lối đi không mất tiền. Nhưng dân làng nghĩ không giống nhau. Nghỉ ở đây hay đi tiếp?', '免费的办法找到了: a free way has been found. But the villagers do not agree. Rest here, or go on?'),
  }),
};

// ---- Chapter 90C: Read the objection --------------------------------------------------------------------------------------------------------
const FOUR_C: Row = {
  oppose: one(0, 'mqoppose', 'Người cau mày cầm tấm bảng gạch chéo: 反对.', 'Somebody frowns and holds a crossed-out sign: 反对.', .9),
  support: one(1, 'mqsupport', 'Hai bàn tay đỡ một người, có dấu tích: 支持决定.', 'Two hands hold somebody up, with a tick: 支持决定.', .9),
  respect: one(2, 'mqrespect', 'Một người cúi đầu lắng nghe người kia nói: 尊重意见.', 'Somebody bows their head and listens: 尊重意见.', .9),
  spare: spare(3),
};
const LINE_C = {
  oppose: V('大家都不反对你的建议: không ai PHẢN ĐỐI.', '大家都不反对你的建议: nobody OPPOSES it.'),
  support: V('家人一直很支持我的决定: ỦNG HỘ.', '家人一直很支持我的决定: they SUPPORT me.'),
  respect: V('我们应该尊重别人的意见: TÔN TRỌNG.', '我们应该尊重别人的意见: to RESPECT.'),
  view: V('你对这个计划有什么看法: CÁCH NHÌN.', '你对这个计划有什么看法: your VIEW.'),
  regard: V('对于这件事，大家都有不同的看法: ĐỐI VỚI.', '对于这件事，大家都有不同的看法: WITH REGARD TO.'),
  unhappy: V('他对这次比赛的结果很不满: BẤT MÃN.', '他对这次比赛的结果很不满: he is UNHAPPY.'),
};
const CALLS_C: Call[] = [
  { need: 'support', words: ['支持'], short: 'rv_s90_support', full: 'rv_s90_support_not', meant: LINE_C.support },
  { need: 'oppose', words: ['反对'], short: 'rv_s90_oppose', full: 'rv_s90_oppose_not', meant: LINE_C.oppose },
  { need: 'respect', words: ['尊重'], short: 'rv_s90_respect', full: 'rv_s90_respect_not', meant: LINE_C.respect },
];
const SPOTS_C: Row = {
  view: one(0, 'mqview', 'Một người nghĩ về bản kế hoạch, kèm dấu hỏi: 你的看法.', 'Somebody ponders a plan, with a question mark: 你的看法.', .9),
  regard: one(1, 'mqregard', 'Ba người, ba ý khác nhau trên bàn: 对于这件事.', 'Three people, three different answers: 对于这件事.', .9),
  unhappy: one(2, 'mqunhappy', 'Bảng tỉ số 0 : 5, một người mặt buồn: 很不满.', 'A score of 0 : 5 and a sad face: 很不满.', .9),
  spare: spare(3),
};
const SPOT_CALLS_C: Call[] = [
  { need: 'unhappy', words: ['不满'], short: 'rv_s90_unhappy', full: 'rv_s90_unhappy_not', meant: LINE_C.unhappy },
  { need: 'view', words: ['看法'], short: 'rv_s90_view', full: 'rv_s90_view_not', meant: LINE_C.view },
  { need: 'regard', words: ['对于'], short: 'rv_s90_regard', full: 'rv_s90_regard_not', meant: LINE_C.regard },
];

let turnC = 0;
const askC = (): void => { lawyer(-3.6, .2, { r: .4, mood: turnC === 0 ? 'wave' : '' }); show((['mqrespect', 'mqsupport', 'mqunhappy'] as const)[turnC] ?? 'mqunhappy', 3.6, -.3, .7); };
const doC = acts(lawyer, () => turnC, ['mqrespect', 'mqsupport', 'mqunhappy']);
const actC = (_: string[], right: boolean): void => { doC(right); if (right) turnC++; };
const ASKS_C: Errand[] = [
  { slots: [['我们应该', '小狗应该'], ['尊重', '吃掉'], ['别人的看法', '别人的饺子']], want: ['我们应该', '尊重', '别人的看法'], about: ['应该', '尊重', '看法'], line: lineOf('rv_s90_ask_respect'), does: actC,
    say: V('Hai người hàng xóm cãi nhau. Nói: CHÚNG TA NÊN TÔN TRỌNG CÁCH NHÌN CỦA NGƯỜI KHÁC.', 'Two neighbours quarrel. Say: WE SHOULD RESPECT OTHER PEOPLE’S VIEWS.'), said: V('Đúng! Họ ngồi xuống nghe nhau. Giờ nói ý mình.', 'Right! They sit down to listen. Now your own side.'),
    gag: got => told(got.join(''), `${{ 我们应该: 'Chúng ta', 小狗应该: 'Chó con' }[got[0]]} nên ${{ 尊重: 'tôn trọng', 吃掉: 'ăn hết' }[got[1]]} ${{ 别人的看法: 'cách nhìn của người khác', 别人的饺子: 'sủi cảo của người khác' }[got[2]]}.`, `${{ 我们应该: 'We', 小狗应该: 'The puppy' }[got[0]]} should ${{ 尊重: 'respect', 吃掉: 'eat up' }[got[1]]} ${{ 别人的看法: 'other people’s views', 别人的饺子: 'other people’s dumplings' }[got[2]]}.`, [
      V('Chó con được cử làm trọng tài, nó sủa cả hai. CHÚNG TA là 我们.', 'The puppy is made referee and barks at both. WE is 我们.'), V('Cãi nhau thêm: ai ăn mất ý kiến của ai? TÔN TRỌNG là 尊重.', 'Now they quarrel over who ate whose opinion. To RESPECT is 尊重.'), V('Bát Giới bày tỏ sự tôn trọng sâu sắc với đĩa sủi cảo. CÁCH NHÌN là 看法.', 'Pigsy pays deep respect to a plate of dumplings. A VIEW is 看法.')], got, ['我们应该', '尊重', '别人的看法']) },
  { slots: [['我', '鱼'], ['支持', '吃掉'], ['免费回复', '免费面条']], want: ['我', '支持', '免费回复'], about: ['我', '支持', '回复'], line: lineOf('rv_s90_ask_support'), does: actC,
    say: V('Một người trong làng muốn nói ý mình: TÔI ỦNG HỘ VIỆC HỒI ĐÁP MIỄN PHÍ.', 'A villager wants to say where they stand: I SUPPORT REPLYING FOR FREE.'), said: V('Đúng! Ý ấy được ghim lên. Còn một ý trái.', 'Right! That view is pinned up. Now the other side.'),
    gag: got => told(got.join(''), `${{ 我: 'Tôi', 鱼: 'Con cá' }[got[0]]} ${{ 支持: 'ủng hộ', 吃掉: 'ăn hết' }[got[1]]} ${{ 免费回复: 'hồi đáp miễn phí', 免费面条: 'mì miễn phí' }[got[2]]}.`, `${{ 我: 'I', 鱼: 'The fish' }[got[0]]} ${{ 支持: 'support', 吃掉: 'eat up' }[got[1]]} ${{ 免费回复: 'free replies', 免费面条: 'free noodles' }[got[2]]}.`, [
      V('Con cá đứng dậy phát biểu rất dài. TÔI là 我.', 'The fish stands up and gives a long speech. I is 我.'), V('Phiếu ủng hộ bị nhai mất. ỦNG HỘ là 支持.', 'The ballot gets chewed up. To SUPPORT is 支持.'), V('Bát Giới ủng hộ hai tay. HỒI ĐÁP là 回复.', 'Pigsy supports it with both hands. A REPLY is 回复.')], got, ['我', '支持', '免费回复']) },
  { slots: [['很多人', '很多鱼'], ['对这个结果', '对这碗面条'], ['不满', '不饿']], want: ['很多人', '对这个结果', '不满'], about: ['多', '结果', '不满'], line: lineOf('rv_s90_ask_unhappy'), does: actC,
    say: V('Báo lại: NHIỀU NGƯỜI KHÔNG HÀI LÒNG VỚI KẾT QUẢ NÀY.', 'Report: MANY PEOPLE ARE UNHAPPY WITH THIS RESULT.'),
    gag: got => told(got.join(''), `${{ 很多人: 'Nhiều người', 很多鱼: 'Nhiều con cá' }[got[0]]} ${{ 不满: 'không hài lòng', 不饿: 'không đói' }[got[2]]} ${{ 对这个结果: 'với kết quả này', 对这碗面条: 'với bát mì này' }[got[1]]}.`, `${{ 很多人: 'Many people', 很多鱼: 'Many fish' }[got[0]]} are ${{ 不满: 'unhappy', 不饿: 'not hungry' }[got[2]]} ${{ 对这个结果: 'with this result', 对这碗面条: 'about this bowl of noodles' }[got[1]]}.`, [
      V('Đàn cá kéo đến biểu tình. NGƯỜI là 人.', 'A school of fish marches in to protest. PEOPLE is 人.'), V('Cả làng họp kín về bát mì. KẾT QUẢ là 结果.', 'The village meets in private about a bowl of noodles. A RESULT is 结果.'), V('Bát Giới tuyên bố no, rồi ăn tiếp. KHÔNG HÀI LÒNG là 不满.', 'Pigsy says he is not hungry and eats on. UNHAPPY is 不满.')], got, ['很多人', '对这个结果', '不满']) },
];

type ClauseK = 'free' | 'rain' | 'lunch' | 'clap';
const CLAUSES: Spot<ClauseK>[] = [
  { k: 'lunch', x: -4.2, open: 'mqqclunch', full: 'mqlclunch', is: V('Đây là bát cơm trưa, không phải điều khoản.', 'That is a lunch bowl, and no clause.') },
  { k: 'free', x: -1.4, open: 'mqqcfree', full: 'mqlcfree', is: V('Đây là điều khoản về giá hồi đáp.', 'This is the clause on the price of a reply.') },
  { k: 'clap', x: 1.4, open: 'mqqcclap', full: 'mqlcclap', is: V('Đây là tiếng vỗ tay của Bát Giới, không phải điều khoản.', 'That is Pigsy’s applause, and no clause.') },
  { k: 'rain', x: 4.2, open: 'mqqcrain', full: 'mqlcrain', is: V('Đây là điều khoản gửi mưa cho địa chỉ trả lời đài.', 'This is the clause on rain for addresses that answer the radio.') },
];
const PINNED: Told<ClauseK>[] = [
  { need: 'free', key: 'rv_s90_pin_free', words: ['支持', '免费'], meant: V('我支持回复免费: về GIÁ hồi đáp.', '我支持回复免费: about the PRICE of a reply.'), said: V('Đúng: ghim dưới điều về giá! Giờ người thứ hai.', 'Right: pinned under the price! Now the second villager.') },
  { need: 'rain', key: 'rv_s90_pin_only', words: ['反对'], meant: V('我反对只给回复广播的地址送雨: về việc GỬI MƯA.', '我反对只给回复广播的地址送雨: about who gets the RAIN.'), said: V('', '') },
];

const VOTE = choose({
  name: LAWYER, who: lawyer, label: V('Cách nào quyết được?', 'How is it decided?'), button: V('Cách này', 'This way'), next: 'rv_s90c_mine', key: 'rv_s90_vote', over: 'mqmargin',
  say: V('Bát Giới vỗ tay rầm rầm và bảo thế là xong. Cách nào mới quyết được cuộc bỏ phiếu?', 'Pigsy claps like thunder and says it is settled. What really decides a vote?'),
  after: V('Đếm ý kiến từng nhà, không đếm tiếng vỗ tay.', 'Count every household, not the applause.'),
  boards: [
    { id: 'clap', what: 'mqvclap', no: V('Vỗ to thì tai đau, chứ không đếm được ai nghĩ gì!', 'Loud clapping hurts the ears, but counts nobody’s opinion!') },
    { id: 'loud', what: 'mqvloud', no: V('Ai hét to nhất không phải là đúng nhất!', 'The loudest voice is not the right one!') },
    { id: 'count', what: 'mqvcount' },
  ],
});
/** The player's own view is asked and never scored: any answer goes on. */
const MINE = choose({
  name: COURIER, who: courier, label: V('Bạn nghĩ thế nào?', 'And what do you think?'), button: V('Ý này', 'This one'), next: 'rv_s90c_film', key: 'rv_s90_mine', over: 'mqthink',
  say: V('Người đưa thư hỏi riêng bạn. Đáp thế nào cũng được, không chấm điểm.', 'The courier asks for your own view. Any answer is fine, and none is marked.'),
  after: V('Ý của bạn được ghi lại, cạnh hai ý kia.', 'Your view is noted beside the other two.'),
  boards: [{ id: 'yes', what: 'mqyes' }, { id: 'no', what: 'mqno' }, { id: 'think', what: 'mqthink' }],
});

const THREE: Record<string, Step> = {
  rv_s90c_intro: chambers(halves(tell({
    who: 'villager', name: () => LAWYER, line: () => 'rv_s90_views', next: 'rv_s90c_teach1', watch: ROOM,
    enter: () => { fresh(); show('mqregard', -2.3, -3.2, 1); lawyer(.1, -2.6, { r: -.2, mood: 'wave' }); courier(1.8, -2.6, { r: -.4 }); place(4.9, .7); },
    text: () => V('Hai người hàng xóm mang hai ý trái nhau đến văn phòng. Cả hai ý đều được giữ lại để đọc.', 'Two neighbours bring two opposite views to the office. Both are kept, so that both can be read.'),
  }))),
  rv_s90c_teach1: chambers(teach({
    who: 'sandy', next: 'rv_s90c_signs',
    list: [
      { ch: '反', word: '反对', say: V('厂 và 又: 反, ngược lại. 反 + 对: PHẢN ĐỐI!', '厂 and 又: 反, the other way round. 反 + 对: to OPPOSE!'), does: alone('mqoppose') },
      { ch: '支', word: '支持', say: V('十 trên, 又 dưới: 支, chống đỡ. 支 + 持: ỦNG HỘ!', '十 above, 又 below: 支, to prop up. 支 + 持: to SUPPORT!'), does: alone('mqsupport') },
      { ch: '尊', word: '尊重', only: PARTS.尊, say: V('酉 bình rượu có sẵn. Viết 寸 ở dưới: 尊, kính. 尊 + 重: TÔN TRỌNG!', '酉, a jar of wine, is there. Write 寸 below: 尊, to honour. 尊 + 重: to RESPECT!'), does: alone('mqrespect') },
    ],
    after: V('支持 hay 反对, cũng phải 尊重 nhau.', 'Whether you 支持 or 反对, you must 尊重 each other.'),
  })),
  rv_s90c_signs: chambers(impostor({
    who: 'sandy', words: ['反对', '支持', '尊重', '收费', '费用'], next: 'rv_s90c_hear1',
    say: V('Bát Giới ghi ý kiến lên bảng, mỗi lượt sai một chữ. Chỗ nào?', 'Pigsy writes the views on the board, and each time one is wrong. Which one?'),
    after: V('Bảng ý kiến đúng rồi. Giờ nghe nhé!', 'The board is right. Now listen!'),
    rounds: [
      { said: V('Đúng! Đỡ người ta dậy là 支持. Thêm lượt nữa.', 'Right! Holding somebody up is 支持. Once more.'), stands: [
        { hz: '反对', under: thing('mqoppose', .9), no: V('Tấm bảng gạch chéo: 反对 đúng rồi.', 'A crossed-out sign: 反对 is right.'), words: ['反对'] },
        { hz: '收费', under: thing('mqsupport', .9), lies: true, truth: '支持', words: ['收费', '支持'] },
        { hz: '尊重', under: thing('mqrespect', .9), no: V('Cúi đầu lắng nghe: 尊重 đúng rồi.', 'A bowed head that listens: 尊重 is right.'), words: ['尊重'] },
      ] },
      { said: V('Đúng! Lắng nghe người khác là 尊重. Lượt cuối.', 'Right! Listening to others is 尊重. Last one.'), stands: [
        { hz: '支持', under: thing('mqsupport', .9), no: V('Hai bàn tay đỡ lấy: 支持 đúng rồi.', 'Two hands that hold up: 支持 is right.'), words: ['支持'] },
        { hz: '费用', under: thing('mqrespect', .9), lies: true, truth: '尊重', words: ['费用', '尊重'] },
        { hz: '反对', under: thing('mqoppose', .9), no: V('Cau mày, lắc tay: 反对 đúng rồi.', 'A frown and a cross: 反对 is right.'), words: ['反对'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '支持', under: thing('mqoppose', .9), lies: true, truth: '反对', words: ['支持', '反对'] },
        { hz: '尊重', under: thing('mqrespect', .9), no: V('Người cúi đầu nghe: 尊重 đúng rồi.', 'Somebody bowing to listen: 尊重 is right.'), words: ['尊重'] },
        { hz: '支持', under: thing('mqsupport', .9), no: V('Hai tay nâng đỡ: 支持 đúng rồi.', 'Two hands holding up: 支持 is right.'), words: ['支持'] },
      ] },
    ],
  })),
  rv_s90c_hear1: chambers(heard(COURIER, hearFour({
    row: FOUR_C, calls: CALLS_C, next: 'rv_s90c_ink1', name: () => COURIER, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Người đưa thư kể lại ai nói gì. Nghe rồi tới đúng hình!', 'The courier tells who said what. Listen, and go to the right picture!'),
    after: V('Ý nào cũng nghe rõ.', 'Every view is heard.'),
  }))),
  rv_s90c_ink1: chambers(mend({
    who: 'tripitaka', words: ['反对', '支持', '尊重'], trace: true, hide: true, next: 'rv_s90c_teach2',
    get only() { return { 尊: PARTS.尊 }; },
    holes: [
      { hz: '反对', at: 0, caption: V('phản đối', 'to oppose'), line: '反对' },
      { hz: '支持', at: 0, caption: V('ủng hộ', 'to support'), line: '支持' },
      { hz: '尊重', at: 0, caption: V('tôn trọng', 'to respect'), line: '尊重' },
    ],
    say: i => [V('Gió thổi mờ bảng ý kiến! “PHẢN ĐỐI”: chữ đầu, 反.', 'The wind has blurred the board! “TO OPPOSE”: the first character, 反.'), V('“ỦNG HỘ”: chữ đầu, 支.', '“TO SUPPORT”: the first character, 支.'), V('“TÔN TRỌNG”: chữ đầu, 尊.', '“TO RESPECT”: the first character, 尊.')][i],
    after: V('Bảng rõ rồi. Còn ba từ để nói về ý kiến.', 'The board is clear. Three more words for talking about views.'),
  })),
  rv_s90c_teach2: chambers(teach({
    who: 'tripitaka', next: 'rv_s90c_read',
    list: [
      { ch: '看', word: '看法', only: PARTS.看, say: V('Bàn tay có sẵn. Viết 目 con mắt ở dưới: 看. 看 + 法: CÁCH NHÌN!', 'The hand is there. Write 目, an eye, below: 看. 看 + 法: a VIEW!'), does: alone('mqview') },
      { ch: '于', word: '对于', say: V('Hai ngang một móc: 于, ở. 对 + 于: ĐỐI VỚI!', 'Two bars and a hook: 于, at. 对 + 于: WITH REGARD TO!'), does: alone('mqregard') },
      { ch: '满', word: '不满', only: PARTS.满, say: V('氵 nước có sẵn. Viết phần bên phải: 满, đầy. 不 + 满: BẤT MÃN!', '氵, water, is there. Write the right side: 满, full. 不 + 满: DISSATISFIED!'), does: alone('mqunhappy') },
    ],
    after: V('对于 chuyện này, có 看法 khác nhau, có người 不满.', '对于 this matter the 看法 differ, and some are 不满.'),
  })),
  rv_s90c_read: chambers(readTo({
    who: 'sandy', name: V('Thư góp ý của dân làng', 'Letters from the villagers'), label: GO, button: HERE, words: ['看法', '对于', '不满'], row: SPOTS_C, next: 'rv_s90c_hear2',
    say: V('Ba lá thư góp ý. Đọc từng lá: nó nói về hình nào?', 'Three letters came in. Read each one: which picture is it about?'),
    after: V('Ba lá thư về đúng chỗ.', 'All three letters are placed.'),
    notices: [
      { line: 'rv_s90_view', words: ['看法'], need: 'view', meant: LINE_C.view, said: V('Đúng: hỏi ý về kế hoạch! Lá tiếp theo.', 'Right: a view on the plan! Next letter.') },
      { line: 'rv_s90_regard', words: ['对于'], need: 'regard', meant: LINE_C.regard, said: V('Đúng: mỗi người một ý! Còn một lá.', 'Right: everybody differs! One left.') },
      { line: 'rv_s90_unhappy', words: ['不满'], need: 'unhappy', meant: LINE_C.unhappy, said: V('', '') },
    ],
  })),
  rv_s90c_hear2: chambers(heard(LAWYER, hearFour({
    row: SPOTS_C, calls: SPOT_CALLS_C, next: 'rv_s90c_say', name: () => LAWYER, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Luật sư đọc to từng lá thư. Nghe rồi tới đúng hình!', 'The lawyer reads the letters aloud. Listen, and go to the right picture!'),
    after: V('Lá thư nào cũng đã nghe.', 'Every letter is heard.'),
  }))),
  rv_s90c_say: chambers(counted(() => { turnC = 0; }, errands(beside(askC), {
    who: 'wukong', words: ['应该', '尊重', '看法', '我', '支持', '回复', '多', '结果', '不满'], whole: true, next: 'rv_s90c_ink2',
    after: V('Đã hoà giải, đã nói ý, đã báo lại.', 'The quarrel is eased, the side is taken, and the report is made.'), rounds: ASKS_C,
  }))),
  rv_s90c_ink2: chambers(mend({
    who: 'tripitaka', words: ['看法', '对于', '不满'], hide: true, next: 'rv_s90c_pin',
    get only() { return { 看: PARTS.看, 满: PARTS.满 }; },
    holes: [
      { hz: '看法', at: 0, caption: V('cách nhìn', 'a view'), line: '看法' },
      { hz: '对于', at: 1, caption: V('đối với', 'with regard to'), line: '对于' },
      { hz: '不满', at: 1, caption: V('bất mãn', 'dissatisfied'), line: '不满' },
    ],
    say: i => [V('Viết mục lục ý kiến từ trí nhớ! “CÁCH NHÌN”: chữ đầu, 看.', 'Write the list of views from memory! “A VIEW”: the first character, 看.'), V('“ĐỐI VỚI”: chữ cuối, 于.', '“WITH REGARD TO”: the last character, 于.'), V('“BẤT MÃN”: chữ cuối, 满.', '“DISSATISFIED”: the last character, 满.')][i],
    after: V('Mục lục xong. Giờ ghim từng ý dưới đúng điều khoản!', 'The list is done. Now pin each view under its clause!'),
  })),
  rv_s90c_pin: chambers(heard(COURIER, filling(CLAUSES, PINNED, {
    label: V('Nghe rồi ghim ý kiến', 'Listen and pin the view'), words: ['支持', '反对', '免费'], next: 'rv_s90c_vote', button: V('Ghim ở đây', 'Pin it here'), slip: 'gbbow',
    say: V('Hai người dân nói hai ý. Ghim mỗi ý dưới điều khoản mà nó nói đến, cả hai đều ở lại.', 'Two villagers give two views. Pin each under the clause it is about, and both stay.'),
    oops: V('Bát Giới ghim nhầm chỗ, tấm giấy rơi ra kèm cái nơ. Nghe lại nhé.', 'Pigsy pins it in the wrong place, and it drops off with a bow. Listen again.'), after: V('Hai ý, hai điều khoản, cả hai đều nhìn thấy được.', 'Two views, two clauses, and both can be seen.'),
  }))),
  rv_s90c_vote: chambers(VOTE),
  rv_s90c_mine: chambers(MINE),
  rv_s90c_film: chambers(halves(tell({
    who: 'villager', name: () => LAWYER, line: () => 'rv_s90_noradio', next: 'rv_s90c_pig', watch: ROOM,
    enter: () => { fresh(); show('mqmargin', -2.3, -3.2, 1.1); lawyer(.1, -2.6, { r: -.2 }); courier(1.8, -2.6, { r: -.4, mood: 'wave' }); place(4.9, .7); },
    text: () => V('Hội đồng làng muốn một cách thiết thực: nhà không có đài cũng trả lời được.', 'The council wants a practical way: homes without a radio must be able to answer too.'),
  }))),
  rv_s90c_pig: chambers(readable(lies({
    words: ['支持', '尊重', '反对', '不满'], next: 'rv_s90c_end',
    say: V('Bát Giới tường thuật cuộc họp. Khớp thì tới 对, không khớp thì tới 不对!', 'Pigsy reports from the meeting. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới nói mọi ý đều tán thành ăn trưa. Luật sư ghi là: chưa rõ.', 'Pigsy says all views favour lunch. The lawyer writes: not yet known.'),
    rounds: [
      { line: lineOf('rv_s90_respect'), honest: true, words: ['尊重'], no: V('Cúi đầu lắng nghe: 尊重别人 nói đúng!', 'A bowed head that listens: 尊重别人 is true!'), scene: () => show('mqrespect', 1.4, .1, .95) },
      { line: lineOf('rv_s90_support'), honest: false, words: ['支持'], no: V('Đây là người cau mày gạch chéo, đâu phải ủng hộ!', 'That is a frown and a cross, and no support!'), scene: () => show('mqoppose', 1.4, .1, .95) },
      { line: lineOf('rv_s90_unhappy'), honest: false, words: ['不满'], no: V('Đây là người được đỡ dậy vui vẻ, không hề bất mãn!', 'That is a happy person being held up, not an unhappy one!'), scene: () => show('mqsupport', 1.4, .1, .95) },
      { line: lineOf('rv_s90_oppose'), honest: true, words: ['反对'], no: V('Gạch chéo tấm bảng: 反对 nói đúng!', 'A crossed-out sign: 反对 is true!'), scene: () => show('mqoppose', 1.4, .1, .95) },
    ],
  }))),
  rv_s90c_end: chambers({
    who: 'wukong', read: true, apart: true, next: 'rv_s91a_intro', watch: () => ROOM, card: () => wonCard(MARGIN_C, g),
    buttons: () => [{ text: V('Chơi lại chặng này', 'Play this stage again'), key: 'N', press: () => to('rv_s90a_intro') }],
    enter: () => { show('mqmargin', -2.4, -3.4, .95); lawyer(-.1, -2.7, { r: .2, mood: 'cheer' }); courier(1.8, -2.6, { r: -.4, mood: 'cheer' }); place(4.9, .6); tomorrow(...MARGIN_C); sfx.win(); },
    say: V('原来的规定是回复免费: chữ chen giữa hai dòng là 收费, ai đó thêm vào sau. Cả hai ý kiến vẫn được giữ. Nhà không có đài sẽ trả lời bằng cách nào? Chơi lại chặng này, hay nghỉ ở đây?', '原来的规定是回复免费: the original rule made replies free, and somebody squeezed 收费 in later. Both views are kept. How will homes without a radio answer? Play this stage again, or rest here?'),
  }),
};

for (const [steps, from] of [[ONE, 'rv_s90a_intro'], [TWO, 'rv_s90b_intro'], [THREE, 'rv_s90c_intro']] as const) onMeadow(steps, from, V('Chữ bên lề', 'A rule in the margin'));
