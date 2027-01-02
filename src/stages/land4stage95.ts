// The apology in the sorting tray (design/stage-95-plan.md): Stage 95, the forty-second of Land 4 (HSK 4).
// The radio host never received the postwoman's apology, and she thought it was refused. Chapter 95A returns each muddled speech bubble to
// its speaker, chapter 95B tells an accident from something done on purpose, and chapter 95C tells a doubting question from a confirmed
// statement, and hearing from agreeing.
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
import { filling, type Spot, type Told } from './land3stage47';
import { at, beside, readable } from './lost';
import { hour, later, onMeadow, place, put, tell, tomorrow } from './picnic';
import { halves } from './school';
import { ROOM, shine, thing } from './shop';
import { FOUR, hearFour, type Call, type Row } from './stop';

/** The new words of the three chapters (20 HSK 4 entries). */
export const SORRY_A = ['烦', '烦恼', '讨厌', '气', '无聊', '伤心', '失望'];
export const SORRY_B = ['后悔', '故意', '误会', '道歉', '原谅', '诚实', '怀疑'];
export const SORRY_C = ['就是', '难道', '究竟', '肯定', '确实', '嗯'];

type Both = ReturnType<typeof V>;
const POST = V('Bà đưa thư', 'The old postwoman'), RADIO = V('Chú phát thanh', 'The radio host');

/** At the radio host’s studio on the east bank, in the sorting room, and beside the village well. */
const scenery = (where: 'quay' | 'sorting' | 'portrait') => (s: Step): Step => { const { enter } = s; return at(where)(Object.assign(s, { enter: () => { hour(.3); enter?.(); } })); };
const east = scenery('quay'), sorting = scenery('sorting'), well = scenery('portrait');
/** Somebody else than the one who stands there is heard. */
const heard = (who: Both, s: Step): Step => Object.assign(s, { name: () => who });
type Put = (x: number, z: number, more?: Partial<Guest>) => void;
const post: Put = (x, z, more = {}) => put('postlady', x, z, more), radio: Put = (x, z, more = {}) => put('announcer', x, z, more), pig: Put = (x, z, more = {}) => put('pigsy', x, z, more);
/** Shows one thing alone while a character is taught. */
const alone = (what: Thing, size = 1.05) => (): void => { clearCloth(); show(what, 0, -2, size); shine(); };
/** What a chapter's orders do: somebody is glad when it is right, and Pigsy is left with a blank sheet when it is not. */
const acts = (glad: Put, turn: () => number, good: readonly Thing[]) => (right: boolean): void => {
  clearCloth(); if (right) glad(-1.6, .3, { r: .4, mood: 'cheer' }); else pig(-1.5, .3, { r: .3, mood: 'sad' });
  show(right ? good[turn()] : 'apoblank', 1.2, 0, .9); poof(right);
};
/** A card with a question mark stands among the things to listen for: nobody speaks of it. */
const spare = (i: number): Row[string] => one(i, 'apospare', 'Tấm thẻ có dấu hỏi. Không ai nhắc tới nó.', 'A card with a question mark. Nobody spoke of it.', .9);
const FIND = V('Nghe rồi tìm đúng hình', 'Listen and find the picture'), THIS = V('Hình này', 'This one'), MORE = V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.');
const GO = V('Đọc rồi tới đúng hình', 'Read and go there'), HERE = V('Đặt ở đây', 'Put it here');
const GOLD = [0xffc23a, 0xfff1cf, 0xff8a2a];

/** Three boards in a row. A board with a `no` is wrong and says why; several may be right. It asks for no word, so it counts for none. */
interface Board { id: string; what: Thing; no?: Both }
function boards(o: { line: string; next: string; who: Put; name: Both; label: Both; button: Both; say: Both; after: Both; boards: readonly Board[] }): Step {
  const X = [-2.8, 0, 2.8];
  return {
    who: 'villager', name: () => o.name, label: o.label, next: o.next, apart: true, watch: () => FOUR, say: o.say, after: o.after,
    get line() { return lineOf(o.line); },
    enter: () => { clearCloth(); clearProps(); o.boards.forEach((b, i) => show(b.what, X[i], -.7, .95)); place(2.8, 4.8); },
    go: (): Target[] => o.boards.map((b, i): Target => ({ x: X[i], z: 1.1, reach: 1.3, y: 3.4, id: b.id, button: o.button, ...b.no
      ? { no: b.no }
      : { act: () => { clearCloth(); show(b.what, 0, -1.9, 1.1); o.who(-3.4, -1.3, { r: .4, mood: 'cheer' }); burst(0, 2, -1.2, 34, GOLD); solved(lineOf(o.line)); } } })),
  };
}

// ---- Chapter 95A: Let them speak ------------------------------------------------------------------------------------------------------------
const FOUR_A: Row = {
  fan: one(0, 'apoirk', 'Một chồng giấy tờ cao ngất, người cau mày: 有点儿烦.', 'A tall pile of papers and a frown: 有点儿烦.', .9),
  worry: one(1, 'apoworry', 'Nằm dưới trăng mà đầu đầy dấu hỏi: 烦恼的事.', 'Lying under the moon with a head full of questions: 烦恼的事.', .9),
  rain: one(2, 'aporain', 'Người đứng ở cửa, trời mưa to: 下雨天出门.', 'Somebody at a door in heavy rain: 下雨天出门.', .9),
  sip: one(3, 'aposip', 'Người đang giận, có người đưa cốc nước: 喝口水.', 'Somebody cross, and a cup held out: 喝口水.', .9),
};
const LINE_A = {
  fan: V('最近事情太多，有点儿烦: hơi PHIỀN.', '最近事情太多，有点儿烦: a bit ANNOYED.'),
  worry: V('睡觉前不要想太多烦恼的事: chuyện PHIỀN NÃO.', '睡觉前不要想太多烦恼的事: WORRIES.'),
  rain: V('我最讨厌下雨天出门: GHÉT nhất.', '我最讨厌下雨天出门: I HATE it most.'),
  sip: V('别生气了，先喝口水吧: đừng GIẬN nữa.', '别生气了，先喝口水吧: do not be ANGRY.'),
  bored: V('一个人在家觉得很无聊: CHÁN.', '一个人在家觉得很无聊: BORED.'),
  sad: V('听到这个消息，她非常伤心: ĐAU LÒNG.', '听到这个消息，她非常伤心: very SAD.'),
  let: V('听到这个结果，大家都很失望: THẤT VỌNG.', '听到这个结果，大家都很失望: DISAPPOINTED.'),
};
const CALLS_A: Call[] = [
  { need: 'rain', words: ['讨厌'], short: 'rv_s95_rain', full: 'rv_s95_rain_not', meant: LINE_A.rain },
  { need: 'fan', words: ['烦'], short: 'rv_s95_fan', full: 'rv_s95_fan_not', meant: LINE_A.fan },
  { need: 'sip', words: ['气'], short: 'rv_s95_sip', full: 'rv_s95_sip_not', meant: LINE_A.sip },
  { need: 'worry', words: ['烦恼'], short: 'rv_s95_worry', full: 'rv_s95_worry_not', meant: LINE_A.worry },
];
const SPOTS_A: Row = {
  bored: one(0, 'apobored', 'Một người ngồi chống cằm nhìn đồng hồ: 很无聊.', 'Somebody sits and watches the clock: 很无聊.', .9),
  spare: spare(1),
  sad: one(2, 'aposad', 'Người khóc cạnh một phong thư: 非常伤心.', 'Somebody cries beside a letter: 非常伤心.', .9),
  let: one(3, 'apolet', 'Bảng tỉ số 0 : 3, ai nấy ỉu xìu: 很失望.', 'A score of 0 : 3 and long faces: 很失望.', .9),
};
const SPOT_CALLS_A: Call[] = [
  { need: 'sad', words: ['伤心'], short: 'rv_s95_sad', full: 'rv_s95_sad_not', meant: LINE_A.sad },
  { need: 'let', words: ['失望'], short: 'rv_s95_let', full: 'rv_s95_let_not', meant: LINE_A.let },
  { need: 'bored', words: ['无聊'], short: 'rv_s95_bored', full: 'rv_s95_bored_not', meant: LINE_A.bored },
];

let turnA = 0;
const askA = (): void => { post(-3.6, .2, { r: .4, mood: turnA === 0 ? 'wave' : '' }); show((['aposip', 'aporain', 'aposad'] as const)[turnA] ?? 'aposad', 3.6, -.3, .7); };
const doA = acts(post, () => turnA, ['aposip', 'aporain', 'aposad']);
const actA = (_: string[], right: boolean): void => { doA(right); if (right) turnA++; };
const ASKS_A: Errand[] = [
  { slots: [['别', '快'], ['生气了', '睡着了'], ['喝口热茶吧', '吃张纸吧']], want: ['别', '生气了', '喝口热茶吧'], about: ['别', '生气', '喝'], line: lineOf('rv_s95_ask_calm'), does: actA,
    say: V('Bát Giới đang đỏ mặt tía tai. Khuyên: ĐỪNG GIẬN NỮA, UỐNG NGỤM TRÀ NÓNG ĐI.', 'Pigsy is red in the face. Tell him: DO NOT BE ANGRY, HAVE A SIP OF HOT TEA.'), said: V('Đúng! Hắn uống trà và nguôi hẳn. Giờ nói chuyện mưa.', 'Right! He drinks and calms down. Now about the rain.'),
    gag: got => told(got.join(''), `${{ 别: 'Đừng', 快: 'Mau' }[got[0]]} ${{ 生气了: 'giận nữa', 睡着了: 'ngủ nữa' }[got[1]]}, ${{ 喝口热茶吧: 'uống ngụm trà nóng đi', 吃张纸吧: 'ăn tờ giấy đi' }[got[2]]}.`, `${{ 别: 'Do not', 快: 'Hurry and' }[got[0]]} ${{ 生气了: 'be angry', 睡着了: 'sleep' }[got[1]]}, ${{ 喝口热茶吧: 'have a sip of hot tea', 吃张纸吧: 'eat a sheet of paper' }[got[2]]}.`, [
      V('Bát Giới vội vàng giận thêm cho kịp giờ. ĐỪNG là 别.', 'Pigsy hurries to be angrier still. DO NOT is 别.'), V('Bát Giới lăn ra ngủ luôn, khỏi giận. GIẬN là 生气.', 'Pigsy falls asleep instead. To be ANGRY is 生气.'), V('Hắn nhai tờ giấy rồi càng tức. UỐNG là 喝.', 'He chews the paper and gets crosser. To DRINK is 喝.')], got, ['别', '生气了', '喝口热茶吧']) },
  { slots: [['我', '鱼'], ['很讨厌', '很喜欢'], ['在下雨天送信', '在下雨天睡觉']], want: ['我', '很讨厌', '在下雨天送信'], about: ['我', '讨厌', '下雨'], line: lineOf('rv_s95_ask_rain'), does: actA,
    say: V('Nói hộ bà đưa thư: TÔI RẤT GHÉT ĐƯA THƯ NGÀY MƯA.', 'Speak for the postwoman: I HATE DELIVERING LETTERS ON RAINY DAYS.'), said: V('Đúng! Bà gật đầu lia lịa. Còn tin buồn kia.', 'Right! She nods hard. Now the sad news.'),
    gag: got => told(got.join(''), `${{ 我: 'Tôi', 鱼: 'Con cá' }[got[0]]} ${{ 很讨厌: 'rất ghét', 很喜欢: 'rất thích' }[got[1]]} ${{ 在下雨天送信: 'đưa thư ngày mưa', 在下雨天睡觉: 'ngủ ngày mưa' }[got[2]]}.`, `${{ 我: 'I', 鱼: 'The fish' }[got[0]]} ${{ 很讨厌: 'hate', 很喜欢: 'love' }[got[1]]} ${{ 在下雨天送信: 'delivering letters in the rain', 在下雨天睡觉: 'sleeping in the rain' }[got[2]]}.`, [
      V('Con cá thì mưa càng khoái! TÔI là 我.', 'A fish loves the rain! I is 我.'), V('Bà đưa thư trợn mắt: thích mưa á? GHÉT là 讨厌.', 'The postwoman stares: love the rain? To HATE is 讨厌.'), V('Bà ngủ gật ngay giữa đường. ĐƯA THƯ là 送信.', 'She dozes off in the road. To deliver letters is 送信.')], got, ['我', '很讨厌', '在下雨天送信']) },
  { slots: [['听到这个消息', '看到这个面包'], ['我', '它'], ['很伤心', '很开心']], want: ['听到这个消息', '我', '很伤心'], about: ['消息', '我', '伤心'], line: lineOf('rv_s95_ask_sad'), does: actA,
    say: V('Chú phát thanh nói thật lòng: NGHE TIN NÀY, TÔI RẤT ĐAU LÒNG.', 'The host says what he feels: HEARING THIS NEWS, I AM VERY SAD.'),
    gag: got => told(got.join(''), `${{ 听到这个消息: 'Nghe tin này', 看到这个面包: 'Thấy ổ bánh này' }[got[0]]}, ${{ 我: 'tôi', 它: 'nó' }[got[1]]} ${{ 很伤心: 'rất đau lòng', 很开心: 'rất vui' }[got[2]]}.`, `${{ 听到这个消息: 'Hearing this news', 看到这个面包: 'Seeing this bread' }[got[0]]}, ${{ 我: 'I am', 它: 'it is' }[got[1]]} ${{ 很伤心: 'very sad', 很开心: 'very happy' }[got[2]]}.`, [
      V('Cả đài quay sang ngắm ổ bánh mì. TIN TỨC là 消息.', 'The whole studio turns to admire the bread. NEWS is 消息.'), V('Cái micro tự dưng đau lòng. TÔI là 我.', 'The microphone suddenly grieves. I is 我.'), V('Chú phát thanh cười toe trước tin buồn. ĐAU LÒNG là 伤心.', 'The host grins at sad news. SAD is 伤心.')], got, ['听到这个消息', '我', '很伤心']) },
];

type Talker = 'mic' | 'bag' | 'bowl';
const TALKERS: Spot<Talker>[] = [
  { k: 'bag', x: -2.8, open: 'apobag', full: 'apobagfull', is: V('Đây là túi thư của bà đưa thư.', 'This is the postwoman’s letter bag.') },
  { k: 'mic', x: 0, open: 'apomic', full: 'apomicfull', is: V('Đây là micro của chú phát thanh.', 'This is the radio host’s microphone.') },
  { k: 'bowl', x: 2.8, open: 'apobowl', full: 'apobowlfull', is: V('Đây là bát mì của Bát Giới.', 'This is Pigsy’s noodle bowl.') },
];
const BUBBLES: Told<Talker>[] = [
  { need: 'mic', key: 'rv_s95_bub_mic', words: ['烦恼'], meant: V('晚上的节目里，我常说…: lời của người nói trên đài.', '晚上的节目里，我常说…: somebody who speaks on the radio.'), said: V('Đúng: nói trong chương trình tối là chú phát thanh! Còn hai lời.', 'Right: the evening programme is the host! Two more.') },
  { need: 'bag', key: 'rv_s95_bub_bag', words: ['讨厌'], meant: V('下雨天我还要送信: người đưa thư nói đấy.', '下雨天我还要送信: somebody who delivers letters.'), said: V('Đúng: đưa thư ngày mưa là bà đưa thư! Còn một lời.', 'Right: rain and letters is the postwoman! One more.') },
  { need: 'bowl', key: 'rv_s95_bub_bowl', words: ['无聊'], meant: V('没有饭吃，太无聊了: than đói đấy.', '没有饭吃，太无聊了: somebody who misses dinner.'), said: V('', '') },
];

const JINGLE = boards({
  name: RADIO, who: radio, label: V('Đâu là nhạc hiệu thời tiết?', 'Which belongs to the weather jingle?'), button: V('Chọn cái này', 'Choose this one'), next: 'rv_s95a_pig', line: 'rv_s95_jingle',
  say: V('Đoạn băng cũ lẫn nhạc hiệu với tiếng người. Phần nào thật sự thuộc nhạc hiệu thời tiết?', 'The old tape mixes the jingle with people. Which part really belongs to the weather jingle?'),
  after: V('Nhạc hiệu chỉ có tiếng mưa. Tiếng ho và câu xin lỗi là của một người.', 'The jingle is only rain. The cough and the apology belong to a person.'),
  boards: [
    { id: 'cough', what: 'apocough', no: V('Tiếng ho là của người, đâu phải nhạc hiệu thời tiết!', 'A cough comes from a person, not from a weather jingle!') },
    { id: 'words', what: 'apowords', no: V('对不起 là lời một người nói với một người, không phải nhạc hiệu.', '对不起 is one person speaking to another, and no jingle.') },
    { id: 'rain', what: 'apodrops' },
  ],
});

const ONE: Record<string, Step> = {
  rv_s95a_intro: east(halves(tell({
    who: 'villager', name: () => RADIO, line: () => 'rv_s95_cough', next: 'rv_s95a_teach1', watch: ROOM,
    enter: () => { fresh(); show('apocough', -2.6, -3, .95); radio(.2, -2.6, { r: -.2, mood: 'wave' }); post(2.6, -2.8, { r: -.4 }); place(4.9, .7); },
    text: () => V('Tiếng ho xin lỗi đã phát trên đài nhiều năm. Chú phát thanh cứ tưởng nó thuộc nhạc hiệu thời tiết. Bà đưa thư đỏ mặt.', 'An apologetic cough has been playing on the radio for years. The host took it for part of the weather jingle. The old postwoman blushes.'),
  }))),
  rv_s95a_teach1: east(teach({
    who: 'sandy', next: 'rv_s95a_signs',
    list: [
      { ch: '烦', word: '烦', only: PARTS.烦, say: V('火 lửa có sẵn. Viết 页 cái đầu bên phải: đầu bốc lửa, 烦, PHIỀN!', '火, fire, is there. Write 页, a head, on the right: a head on fire, 烦, ANNOYED!'), does: alone('apoirk') },
      { ch: '恼', word: '烦恼', only: PARTS.恼, say: V('忄 lòng có sẵn. Viết phần bên phải: 恼, bực dọc. 烦 + 恼: PHIỀN NÃO!', '忄, the heart, is there. Write the right side: 恼, vexed. 烦 + 恼: WORRIES!'), does: alone('apoworry') },
      { ch: '厌', word: '讨厌', only: PARTS.厌, say: V('厂 có sẵn. Viết 犬 con chó ở trong: 厌, chán ghét. 讨 + 厌: GHÉT!', '厂 is there. Write 犬, a dog, inside: 厌, fed up. 讨 + 厌: to HATE!'), does: alone('aporain') },
      { ch: '气', word: '气', say: V('Bốn nét như làn hơi bay lên: 气, khí. 生气 là nổi giận!', 'Four strokes like rising steam: 气, breath. 生气 is to get angry!'), does: alone('aposip') },
    ],
    after: V('烦, 烦恼, 讨厌, rồi 生气: mỗi mức một chữ.', '烦, 烦恼, 讨厌, then 生气: a word for each shade.'),
  })),
  rv_s95a_signs: east(impostor({
    who: 'sandy', words: ['烦', '烦恼', '讨厌', '气', '支持', '尊重'], next: 'rv_s95a_hear1',
    say: V('Nhãn trên các bong bóng lời bị dán lộn, mỗi lượt sai một cái. Cái nào?', 'The speech bubbles are labelled wrong, one each time. Which one?'),
    after: V('Nhãn đúng rồi. Giờ nghe người ta nói nhé!', 'The labels are right. Now hear them speak!'),
    rounds: [
      { said: V('Đúng! Giấy chất đống thì 烦. Thêm lượt nữa.', 'Right! A pile of work is 烦. Once more.'), stands: [
        { hz: '烦恼', under: thing('apoworry', .9), no: V('Nằm thao thức với chuyện lo: 烦恼 đúng rồi.', 'Lying awake with troubles: 烦恼 is right.'), words: ['烦恼'] },
        { hz: '支持', under: thing('apoirk', .9), lies: true, truth: '烦', words: ['支持', '烦'] },
        { hz: '讨厌', under: thing('aporain', .9), no: V('Mưa thì ghét ra ngoài: 讨厌 đúng rồi.', 'Hating to go out in the rain: 讨厌 is right.'), words: ['讨厌'] },
      ] },
      { said: V('Đúng! Ghét mưa là 讨厌. Lượt cuối.', 'Right! Hating rain is 讨厌. Last one.'), stands: [
        { hz: '尊重', under: thing('aporain', .9), lies: true, truth: '讨厌', words: ['尊重', '讨厌'] },
        { hz: '气', under: thing('aposip', .9), no: V('Người giận được mời nước: 气 đúng rồi.', 'Somebody cross is offered water: 气 is right.'), words: ['气'] },
        { hz: '烦', under: thing('apoirk', .9), no: V('Chồng giấy và cái cau mày: 烦 đúng rồi.', 'A pile of papers and a frown: 烦 is right.'), words: ['烦'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '烦恼', under: thing('apoworry', .9), no: V('Đầu đầy dấu hỏi lúc ngủ: 烦恼 đúng rồi.', 'A head full of questions at night: 烦恼 is right.'), words: ['烦恼'] },
        { hz: '气', under: thing('aposip', .9), no: V('Mặt đỏ, có cốc nước: 气 đúng rồi.', 'A red face and a cup: 气 is right.'), words: ['气'] },
        { hz: '讨厌', under: thing('aposip', .9), lies: true, truth: '气', words: ['讨厌', '气'] },
      ] },
    ],
  })),
  rv_s95a_hear1: east(heard(RADIO, hearFour({
    row: FOUR_A, calls: CALLS_A, next: 'rv_s95a_ink1', name: () => RADIO, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Chú phát thanh mở lại từng lời. Nghe rồi tới đúng hình, đừng đoán qua nét mặt!', 'The host plays the sayings back. Listen, and go to the right picture. Do not guess from faces!'),
    after: V('Bốn lời, bốn chuyện, bạn nghe ra hết!', 'Four sayings, four stories, and you heard them all!'),
  }))),
  rv_s95a_ink1: east(mend({
    who: 'tripitaka', words: ['烦', '烦恼', '讨厌', '气'], trace: true, hide: true, next: 'rv_s95a_teach2',
    get only() { return { 烦: PARTS.烦, 恼: PARTS.恼, 厌: PARTS.厌 }; },
    holes: [
      { hz: '烦', at: 0, caption: V('phiền', 'annoyed'), line: '烦' },
      { hz: '烦恼', at: 1, caption: V('phiền não', 'worries'), line: '烦恼' },
      { hz: '讨厌', at: 1, caption: V('ghét', 'to hate'), line: '讨厌' },
      { hz: '气', at: 0, caption: V('giận, khí', 'anger, breath'), line: '气' },
    ],
    say: i => [V('Băng cũ làm mờ nhãn! “PHIỀN”: 烦.', 'The old tape has smudged the labels! “ANNOYED”: 烦.'), V('“PHIỀN NÃO”: chữ cuối, 恼.', '“WORRIES”: the last character, 恼.'), V('“GHÉT”: chữ cuối, 厌.', '“TO HATE”: the last character, 厌.'), V('“GIẬN”: 气.', '“ANGER”: 气.')][i],
    after: V('Nhãn rõ rồi. Còn ba lời buồn hơn.', 'The labels are clear. Three sadder sayings remain.'),
  })),
  rv_s95a_teach2: east(teach({
    who: 'tripitaka', next: 'rv_s95a_read',
    list: [
      { ch: '聊', word: '无聊', only: PARTS.聊, say: V('耳 tai có sẵn. Viết 卯 bên phải: 聊, chuyện trò. 无 + 聊: không có gì để chuyện trò, CHÁN!', '耳, an ear, is there. Write 卯 on the right: 聊, to chat. 无 + 聊: nothing to chat about, BORED!'), does: alone('apobored') },
      { ch: '伤', word: '伤心', only: PARTS.伤, say: V('亻 người có sẵn. Viết phần bên phải: 伤, tổn thương. 伤 + 心: ĐAU LÒNG!', '亻, a person, is there. Write the right side: 伤, to hurt. 伤 + 心: SAD AT HEART!'), does: alone('aposad') },
      { ch: '望', word: '失望', only: PARTS.望, say: V('Phần trên có sẵn. Viết 王 ở dưới: 望, trông mong. 失 + 望: THẤT VỌNG!', 'The top is there. Write 王 below: 望, to hope. 失 + 望: hope lost, DISAPPOINTED!'), does: alone('apolet') },
    ],
    after: V('无聊, 伤心, 失望: ba kiểu buồn khác nhau.', '无聊, 伤心, 失望: three kinds of low.'),
  })),
  rv_s95a_read: east(readTo({
    who: 'sandy', name: V('Giấy ghim ở đài', 'Notes at the studio'), label: GO, button: HERE, words: ['无聊', '伤心', '失望'], row: SPOTS_A, next: 'rv_s95a_hear2',
    say: V('Ba mẩu giấy ghim trong phòng thu. Đọc từng mẩu: nó nói về hình nào?', 'Three notes are pinned in the studio. Read each one: which picture is it about?'),
    after: V('Ba mẩu giấy về đúng chỗ rồi!', 'All three notes are in their places!'),
    notices: [
      { line: 'rv_s95_bored', words: ['无聊'], need: 'bored', meant: LINE_A.bored, said: V('Đúng: ở nhà một mình thì chán! Mẩu tiếp theo.', 'Right: alone at home is dull! Next note.') },
      { line: 'rv_s95_sad', words: ['伤心'], need: 'sad', meant: LINE_A.sad, said: V('Đúng: tin ấy làm cô đau lòng! Còn một mẩu.', 'Right: the news hurts! One left.') },
      { line: 'rv_s95_let', words: ['失望'], need: 'let', meant: LINE_A.let, said: V('', '') },
    ],
  })),
  rv_s95a_hear2: east(heard(POST, hearFour({
    row: SPOTS_A, calls: SPOT_CALLS_A, next: 'rv_s95a_say', name: () => POST, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Bà đưa thư đọc lại ba mẩu giấy. Nghe rồi tới đúng hình!', 'The postwoman reads the three notes aloud. Listen, and go to the right picture!'),
    after: V('Câu nào cũng tìm được hình của nó.', 'Every sentence has its picture.'),
  }))),
  rv_s95a_say: east(counted(() => { turnA = 0; }, errands(beside(askA), {
    who: 'wukong', words: ['别', '生气', '喝', '我', '讨厌', '下雨', '消息', '伤心'], whole: true, next: 'rv_s95a_ink2',
    after: V('Ai cũng đã được nói ra lòng mình.', 'Everybody has said what they feel.'), rounds: ASKS_A,
  }))),
  rv_s95a_ink2: east(mend({
    who: 'tripitaka', words: ['无聊', '伤心', '失望', '气'], hide: true, next: 'rv_s95a_bubble',
    get only() { return { 聊: PARTS.聊, 伤: PARTS.伤, 望: PARTS.望 }; },
    holes: [
      { hz: '无聊', at: 1, caption: V('chán', 'bored'), line: '无聊' },
      { hz: '伤心', at: 0, caption: V('đau lòng', 'sad at heart'), line: '伤心' },
      { hz: '失望', at: 1, caption: V('thất vọng', 'disappointed'), line: '失望' },
      { hz: '气', at: 0, caption: V('giận, khí', 'anger, breath'), line: '气' },
    ],
    say: i => [V('Viết lại mục lục băng từ trí nhớ! “CHÁN”: chữ cuối, 聊.', 'Write the tape list from memory! “BORED”: the last character, 聊.'), V('“ĐAU LÒNG”: chữ đầu, 伤.', '“SAD”: the first character, 伤.'), V('“THẤT VỌNG”: chữ cuối, 望.', '“DISAPPOINTED”: the last character, 望.'), V('“GIẬN”: 气.', '“ANGER”: 气.')][i],
    after: V('Mục lục xong. Mà ba lời kia rơi khỏi chủ rồi!', 'The list is done. But three sayings have lost their speakers!'),
  })),
  rv_s95a_bubble: east(heard(RADIO, filling(TALKERS, BUBBLES, {
    label: V('Nghe rồi trả lời lại cho chủ', 'Listen and give it back'), words: ['烦恼', '讨厌', '无聊'], next: 'rv_s95a_jingle', button: V('Trả ở đây', 'Give it back here'), slip: 'apoblank',
    say: V('Bong bóng lời rơi lộn chỗ. Nghe xem câu nào của ai, rồi trả cho đúng người.', 'The speech bubbles are in the wrong places. Hear whose each one is, and give it back.'),
    oops: V('Bong bóng bật ngược lại như quả bóng. Nghe lại nhé.', 'The bubble bounces back like a ball. Listen again.'), after: V('Ba lời, ba người, không cần nhìn mặt đoán.', 'Three sayings, three speakers, and no guessing from faces.'),
  }))),
  rv_s95a_jingle: east(JINGLE),
  rv_s95a_pig: east(readable(lies({
    words: ['烦', '讨厌', '伤心', '失望'], next: 'rv_s95a_end',
    say: V('Bát Giới đọc lại băng. Khớp thì tới 对, không khớp thì tới 不对!', 'Pigsy reads the tape back. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới bảo hắn chỉ phiền vì đói. Ai cũng tin.', 'Pigsy says he is only annoyed because he is hungry. Everybody believes him.'),
    rounds: [
      { line: lineOf('rv_s95_fan'), honest: false, words: ['烦'], no: V('Đây là cốc nước mời người đang giận, không phải chồng việc!', 'That is water for somebody cross, not a pile of work!'), scene: () => show('aposip', 1.4, .1, .95) },
      { line: lineOf('rv_s95_rain'), honest: true, words: ['讨厌'], no: V('Người đứng cửa nhìn mưa: 讨厌下雨天 đúng!', 'Somebody at the door watching the rain: 讨厌下雨天 is true!'), scene: () => show('aporain', 1.4, .1, .95) },
      { line: lineOf('rv_s95_sad'), honest: true, words: ['伤心'], no: V('Người khóc bên phong thư: 非常伤心 đúng!', 'Somebody crying beside a letter: 非常伤心 is true!'), scene: () => show('aposad', 1.4, .1, .95) },
      { line: lineOf('rv_s95_let'), honest: false, words: ['失望'], no: V('Đây là người ngồi nhìn đồng hồ, chưa có kết quả nào!', 'That is somebody watching a clock, and no result at all!'), scene: () => show('apobored', 1.4, .1, .95) },
    ],
  }))),
  rv_s95a_end: east({
    who: 'wukong', read: true, apart: true, next: 'rv_s95b_intro', watch: () => ROOM, card: () => wonCard(SORRY_A, g),
    enter: () => { show('apomicfull', -2.6, -3, .95); radio(.2, -2.6, { r: .1, mood: 'cheer' }); post(2.6, -2.8, { r: -.4 }); place(4.9, .6); tomorrow(...SORRY_A); sfx.win(); later(.6, () => say(lineOf('rv_s95_speakers'))); },
    say: V('话都找到主人了: lời nào cũng về đúng người nói. Nhưng tiếng ho kia của ai? Nghỉ ở đây hay đi tiếp?', '话都找到主人了: every saying is back with its speaker. But whose was the cough? Rest here, or go on?'),
  }),
};

// ---- Chapter 95B: What happened -------------------------------------------------------------------------------------------------------------
const FOUR_B: Row = {
  race: one(0, 'aporace', 'Người đeo huy chương cười ở vạch đích: 参加比赛.', 'Somebody smiles at the finish with a medal: 参加比赛.', .9),
  late: one(1, 'apolate', 'Xe hỏng dọc đường, đồng hồ đã muộn: 不是故意迟到.', 'A broken bus and a late clock: 不是故意迟到.', .9),
  mix: one(2, 'apomix', 'Hai người mũi tên chỉ ngược nhau: 误会.', 'Two people, and arrows going different ways: 误会.', .9),
  bow: one(3, 'apobow', 'Học sinh cúi đầu trước thầy: 道歉.', 'A student bows to a teacher: 道歉.', .9),
};
const LINE_B = {
  race: V('一点儿也不后悔参加这次比赛: không HỐI HẬN.', '一点儿也不后悔参加这次比赛: no REGRET.'),
  late: V('他不是故意迟到的: không CỐ Ý.', '他不是故意迟到的: not ON PURPOSE.'),
  mix: V('对不起，我刚才误会你了: HIỂU LẦM.', '对不起，我刚才误会你了: a MISUNDERSTANDING.'),
  bow: V('已经向老师道歉了: đã XIN LỖI.', '已经向老师道歉了: has APOLOGISED.'),
  forgive: V('请你原谅我吧: xin THA THỨ.', '请你原谅我吧: please FORGIVE.'),
  honest: V('他是一个非常诚实的人: THÀNH THẬT.', '他是一个非常诚实的人: HONEST.'),
  doubt: V('我有点儿怀疑他说的话是不是真的: NGHI NGỜ.', '我有点儿怀疑他说的话是不是真的: I DOUBT it.'),
};
const CALLS_B: Call[] = [
  { need: 'mix', words: ['误会'], short: 'rv_s95_mix', full: 'rv_s95_mix_not', meant: LINE_B.mix },
  { need: 'race', words: ['后悔'], short: 'rv_s95_race', full: 'rv_s95_race_not', meant: LINE_B.race },
  { need: 'bow', words: ['道歉'], short: 'rv_s95_bow', full: 'rv_s95_bow_not', meant: LINE_B.bow },
  { need: 'late', words: ['故意'], short: 'rv_s95_late', full: 'rv_s95_late_not', meant: LINE_B.late },
];
const SPOTS_B: Row = {
  forgive: one(0, 'apoforgive', 'Hai người đưa tay cho nhau, có trái tim: 原谅.', 'Two people reach out, with a heart: 原谅.', .9),
  honest: one(1, 'apohonest', 'Người nhặt được ví đem trả chủ: 诚实.', 'Somebody returns a found purse: 诚实.', .9),
  spare: spare(2),
  doubt: one(3, 'apodoubt', 'Người soi tờ giấy bằng kính lúp: 怀疑.', 'Somebody studies a paper with a glass: 怀疑.', .9),
};
const SPOT_CALLS_B: Call[] = [
  { need: 'honest', words: ['诚实'], short: 'rv_s95_honest', full: 'rv_s95_honest_not', meant: LINE_B.honest },
  { need: 'doubt', words: ['怀疑'], short: 'rv_s95_doubt', full: 'rv_s95_doubt_not', meant: LINE_B.doubt },
  { need: 'forgive', words: ['原谅'], short: 'rv_s95_forgive', full: 'rv_s95_forgive_not', meant: LINE_B.forgive },
];

let turnB = 0;
const askB = (): void => { radio(-3.6, .2, { r: .4, mood: turnB === 0 ? 'wave' : '' }); show((['apomix', 'apolate', 'apoforgive'] as const)[turnB] ?? 'apoforgive', 3.6, -.3, .7); };
const doB = acts(radio, () => turnB, ['aposorry', 'apolate', 'apoforgive']);
const actB = (_: string[], right: boolean): void => { doB(right); if (right) turnB++; };
const ASKS_B: Errand[] = [
  { slots: [['对不起', '再见'], ['我刚才', '鱼刚才'], ['误会你了', '吃掉你了']], want: ['对不起', '我刚才', '误会你了'], about: ['对不起', '刚才', '误会'], line: lineOf('rv_s95_ask_mix'), does: actB,
    say: V('Chú phát thanh muốn nói: XIN LỖI, VỪA RỒI TÔI HIỂU LẦM BẠN.', 'The host wants to say: SORRY, I MISUNDERSTOOD YOU JUST NOW.'), said: V('Đúng! Bà đưa thư ngẩng lên. Giờ chuyện đến muộn.', 'Right! The postwoman looks up. Now about being late.'),
    gag: got => told(got.join(''), `${{ 对不起: 'Xin lỗi', 再见: 'Tạm biệt' }[got[0]]}, ${{ 我刚才: 'vừa rồi tôi', 鱼刚才: 'vừa rồi con cá' }[got[1]]} ${{ 误会你了: 'đã hiểu lầm bạn', 吃掉你了: 'đã ăn mất bạn' }[got[2]]}.`, `${{ 对不起: 'Sorry', 再见: 'Goodbye' }[got[0]]}, ${{ 我刚才: 'just now I', 鱼刚才: 'just now the fish' }[got[1]]} ${{ 误会你了: 'misunderstood you', 吃掉你了: 'ate you up' }[got[2]]}.`, [
      V('Chú vẫy tay rồi đi mất, chẳng ai được xin lỗi. XIN LỖI là 对不起.', 'He waves and walks off, and nobody is apologised to. SORRY is 对不起.'), V('Con cá đứng ra nhận lỗi rất trang trọng. TÔI là 我.', 'The fish takes the blame very solemnly. I is 我.'), V('Bà đưa thư chạy mất vì sợ bị ăn! HIỂU LẦM là 误会.', 'The postwoman runs off, afraid of being eaten! To MISUNDERSTAND is 误会.')], got, ['对不起', '我刚才', '误会你了']) },
  { slots: [['他', '它'], ['不是故意', '是故意'], ['迟到的', '睡觉的']], want: ['他', '不是故意', '迟到的'], about: ['他', '故意', '迟到'], line: lineOf('rv_s95_ask_late'), does: actB,
    say: V('Bênh anh đến muộn: ANH ẤY KHÔNG CỐ Ý ĐẾN MUỘN.', 'Stand up for the latecomer: HE DID NOT COME LATE ON PURPOSE.'), said: V('Đúng! Tai nạn chứ không phải cố tình. Còn một lời.', 'Right! An accident, not on purpose. One more thing.'),
    gag: got => told(got.join(''), `${{ 他: 'Anh ấy', 它: 'Nó' }[got[0]]} ${{ 不是故意: 'không cố ý', 是故意: 'cố ý' }[got[1]]} ${{ 迟到的: 'đến muộn', 睡觉的: 'ngủ quên' }[got[2]]}.`, `${{ 他: 'He', 它: 'It' }[got[0]]} ${{ 不是故意: 'did not mean to', 是故意: 'meant to' }[got[1]]} ${{ 迟到的: 'be late', 睡觉的: 'sleep' }[got[2]]}.`, [
      V('Cái đồng hồ bị mắng oan. ANH ẤY là 他.', 'The clock gets the blame. HE is 他.'), V('Cả làng cau mày: cố ý thật à? KHÔNG CỐ Ý là 不是故意.', 'The village frowns: on purpose? NOT ON PURPOSE is 不是故意.'), V('Bát Giới ngáp theo cả làng. ĐẾN MUỘN là 迟到.', 'Pigsy yawns for everybody. To be LATE is 迟到.')], got, ['他', '不是故意', '迟到的']) },
  { slots: [['请你', '别让'], ['原谅', '怀疑'], ['我吧', '鱼吧']], want: ['请你', '原谅', '我吧'], about: ['请', '原谅', '我'], line: lineOf('rv_s95_ask_please'), does: actB,
    say: V('Bà đưa thư nói: XIN BẠN THA THỨ CHO TÔI.', 'The postwoman says: PLEASE FORGIVE ME.'),
    gag: got => told(got.join(''), `${{ 请你: 'Xin bạn', 别让: 'Đừng để' }[got[0]]} ${{ 原谅: 'tha thứ', 怀疑: 'nghi ngờ' }[got[1]]} ${{ 我吧: 'cho tôi', 鱼吧: 'con cá' }[got[2]]}.`, `${{ 请你: 'Please', 别让: 'Do not let' }[got[0]]} ${{ 原谅: 'forgive', 怀疑: 'doubt' }[got[1]]} ${{ 我吧: 'me', 鱼吧: 'the fish' }[got[2]]}.`, [
      V('Câu cầu xin thành câu cấm đoán. XIN BẠN là 请你.', 'The plea turns into a ban. PLEASE is 请.'), V('Ai nấy soi bà bằng kính lúp. THA THỨ là 原谅.', 'Everybody inspects her with a glass. To FORGIVE is 原谅.'), V('Con cá được tha bổng, bà thì không. TÔI là 我.', 'The fish is pardoned, and she is not. ME is 我.')], got, ['请你', '原谅', '我吧']) },
];

const FACT = boards({
  name: RADIO, who: radio, label: V('Đâu là bằng chứng?', 'Which one is proof?'), button: V('Chọn cái này', 'Choose this one'), next: 'rv_s95b_order', line: 'rv_s95_fact',
  say: V('Lời xin lỗi có thật sự không tới nơi? Chọn bằng chứng, đừng chọn lời đoán.', 'Did the apology really never arrive? Choose proof, not a guess.'),
  after: V('Phong thư còn nằm trong khay: chuyện đó nhìn thấy được, không phải đoán.', 'The envelope is still in the tray: that can be seen, and is no guess.'),
  boards: [
    { id: 'rumour', what: 'aporumour', no: V('Lời hàng xóm kể lại chưa phải bằng chứng.', 'What the neighbour says is not proof.') },
    { id: 'sealed', what: 'aposealed' },
    { id: 'hunch', what: 'apohunch', no: V('Cảm giác của chú phát thanh chỉ là đoán.', 'The host’s hunch is only a guess.') },
  ],
});
const AFTER = boards({
  name: POST, who: post, label: V('Hiểu lầm xong thì làm gì?', 'After a misunderstanding, what comes next?'), button: V('Làm thế này', 'Do this'), next: 'rv_s95b_give', line: 'rv_s95_sorry',
  say: V('Hiểu lầm đã rõ. Bước tiếp theo là gì?', 'The misunderstanding is clear now. What comes next?'),
  after: V('Hiểu lầm trước, xin lỗi sau.', 'First the misunderstanding, then the apology.'),
  boards: [
    { id: 'hide', what: 'apohide', no: V('Giấu thư đi thì hiểu lầm càng sâu.', 'Hiding the letter only makes it worse.') },
    { id: 'blame', what: 'apoblame', no: V('Đổ lỗi qua lại thì chẳng ai nghe ai.', 'Blaming one another, nobody listens.') },
    { id: 'sorry', what: 'aposorry' },
  ],
});
/** The one who gets the apology chooses: to wait, to answer or to hear it again. Every answer is taken, and none is marked. */
const GIVE = boards({
  name: POST, who: post, label: V('Để người nghe chọn', 'Let the listener choose'), button: V('Cách này', 'This way'), next: 'rv_s95b_pig', line: 'rv_s95_choose',
  say: V('Bà đưa thư không ép ai. Người nhận muốn chờ, đáp lại hay nghe lại? Chọn gì cũng được, không chấm điểm.', 'The postwoman pushes nobody. Wait, answer or listen again? Any choice is fine, and none is marked.'),
  after: V('Người nhận được tự chọn. Lời xin lỗi vẫn đứng đó.', 'The listener chooses. The apology still stands.'),
  boards: [{ id: 'wait', what: 'apowait' }, { id: 'answer', what: 'apoanswer' }, { id: 'again', what: 'apoagain' }],
});

const TWO: Record<string, Step> = {
  rv_s95b_intro: sorting(halves(tell({
    who: 'villager', name: () => RADIO, line: () => 'rv_s95_meant', next: 'rv_s95b_teach1', watch: ROOM,
    enter: () => { fresh(); show('aposealed', -2.6, -3, .95); radio(.2, -2.6, { r: -.2, mood: 'wave' }); post(2.6, -2.8, { r: -.4 }); place(4.9, .7); },
    text: () => V('Dưới đáy khay phân thư có một phong bì chưa gửi. Chú phát thanh nhìn bà đưa thư và nói điều chú nghĩ bấy lâu.', 'At the bottom of the sorting tray lies an unsent envelope. The host looks at the old postwoman and says what he thought all along.'),
  }))),
  rv_s95b_teach1: sorting(teach({
    who: 'sandy', next: 'rv_s95b_signs',
    list: [
      { ch: '悔', word: '后悔', only: PARTS.悔, say: V('忄 lòng có sẵn. Viết 每 bên phải: 悔, hối. 后 + 悔: HỐI HẬN!', '忄, the heart, is there. Write 每 on the right: 悔, to repent. 后 + 悔: to REGRET!'), does: alone('aporace') },
      { ch: '故', word: '故意', only: PARTS.故, say: V('古 có sẵn. Viết 攵 bên phải: 故, cố. 故 + 意 ý: CỐ Ý!', '古 is there. Write 攵 on the right: 故, a reason. 故 + 意, intent: ON PURPOSE!'), does: alone('apolate') },
      { ch: '误', word: '误会', only: PARTS.误, say: V('讠 lời nói có sẵn. Viết 吴 bên phải: 误, lầm. 误 + 会: HIỂU LẦM!', '讠, speech, is there. Write 吴 on the right: 误, mistaken. 误 + 会: a MISUNDERSTANDING!'), does: alone('apomix') },
      { ch: '歉', word: '道歉', only: PARTS.歉, say: V('兼 bên trái có sẵn. Viết 欠 bên phải: 歉, áy náy. 道 + 歉: XIN LỖI!', '兼 is there. Write 欠 on the right: 歉, sorry. 道 + 歉: to APOLOGISE!'), does: alone('apobow') },
    ],
    after: V('误会 thì 道歉, không phải 故意 đâu.', 'After a 误会 comes 道歉, and it was not 故意.'),
  })),
  rv_s95b_signs: sorting(impostor({
    who: 'sandy', words: ['后悔', '故意', '误会', '道歉', '支持', '反对'], next: 'rv_s95b_hear1',
    say: V('Bát Giới dán nhãn lên khay thư, mỗi lượt sai một cái. Cái nào?', 'Pigsy has labelled the letter trays, and each time one is wrong. Which one?'),
    after: V('Khay thư đúng nhãn rồi. Giờ nghe nhé!', 'The trays are right. Now listen!'),
    rounds: [
      { said: V('Đúng! Huy chương mà không hối là 后悔 đấy. Thêm lượt nữa.', 'Right! A medal and no 后悔. Once more.'), stands: [
        { hz: '支持', under: thing('aporace', .9), lies: true, truth: '后悔', words: ['支持', '后悔'] },
        { hz: '故意', under: thing('apolate', .9), no: V('Xe hỏng làm muộn: 故意 (không cố) đúng rồi.', 'A broken bus and a late clock: 故意 is right here.'), words: ['故意'] },
        { hz: '误会', under: thing('apomix', .9), no: V('Hai mũi tên ngược nhau: 误会 đúng rồi.', 'Two arrows that miss: 误会 is right.'), words: ['误会'] },
      ] },
      { said: V('Đúng! Hai người hiểu trật là 误会. Lượt cuối.', 'Right! Crossed wires are a 误会. Last one.'), stands: [
        { hz: '道歉', under: thing('apobow', .9), no: V('Cúi đầu trước thầy: 道歉 đúng rồi.', 'Bowing to the teacher: 道歉 is right.'), words: ['道歉'] },
        { hz: '反对', under: thing('apomix', .9), lies: true, truth: '误会', words: ['反对', '误会'] },
        { hz: '后悔', under: thing('aporace', .9), no: V('Vạch đích và huy chương: 后悔 đúng rồi.', 'A finish line and a medal: 后悔 is right.'), words: ['后悔'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '故意', under: thing('apolate', .9), no: V('Đến muộn mà không cố: 故意 đúng rồi.', 'Late without meaning to: 故意 is right.'), words: ['故意'] },
        { hz: '道歉', under: thing('apobow', .9), no: V('Người cúi đầu: 道歉 đúng rồi.', 'A bowed head: 道歉 is right.'), words: ['道歉'] },
        { hz: '后悔', under: thing('apobow', .9), lies: true, truth: '道歉', words: ['后悔', '道歉'] },
      ] },
    ],
  })),
  rv_s95b_hear1: sorting(heard(POST, hearFour({
    row: FOUR_B, calls: CALLS_B, next: 'rv_s95b_ink1', name: () => POST, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Bà đưa thư kể chuyện đã xảy ra. Nghe rồi tới đúng hình!', 'The postwoman tells what happened. Listen, and go to the right picture!'),
    after: V('Chuyện nào cũng đã rõ.', 'Each story is clear.'),
  }))),
  rv_s95b_ink1: sorting(mend({
    who: 'tripitaka', words: ['后悔', '故意', '误会', '道歉'], trace: true, hide: true, next: 'rv_s95b_teach2',
    get only() { return { 悔: PARTS.悔, 故: PARTS.故, 误: PARTS.误, 歉: PARTS.歉 }; },
    holes: [
      { hz: '后悔', at: 1, caption: V('hối hận', 'to regret'), line: '后悔' },
      { hz: '故意', at: 0, caption: V('cố ý', 'on purpose'), line: '故意' },
      { hz: '误会', at: 0, caption: V('hiểu lầm', 'to misunderstand'), line: '误会' },
      { hz: '道歉', at: 1, caption: V('xin lỗi', 'to apologise'), line: '道歉' },
    ],
    say: i => [V('Phong bì cũ nhoè chữ! “HỐI HẬN”: chữ cuối, 悔.', 'The old envelope is smudged! “TO REGRET”: the last character, 悔.'), V('“CỐ Ý”: chữ đầu, 故.', '“ON PURPOSE”: the first character, 故.'), V('“HIỂU LẦM”: chữ đầu, 误.', '“TO MISUNDERSTAND”: the first character, 误.'), V('“XIN LỖI”: chữ cuối, 歉.', '“TO APOLOGISE”: the last character, 歉.')][i],
    after: V('Chữ rõ rồi. Còn ba từ về sau khi xin lỗi.', 'The writing is clear. Three words for after the apology.'),
  })),
  rv_s95b_teach2: sorting(teach({
    who: 'tripitaka', next: 'rv_s95b_read',
    list: [
      { ch: '谅', word: '原谅', only: PARTS.谅, say: V('讠 lời có sẵn. Viết 京 bên phải: 谅, thông cảm. 原 + 谅: THA THỨ!', '讠, speech, is there. Write 京 on the right: 谅, to understand. 原 + 谅: to FORGIVE!'), does: alone('apoforgive') },
      { ch: '诚', word: '诚实', only: PARTS.诚, say: V('讠 lời có sẵn. Viết 成 bên phải: 诚, thành. 诚 + 实: THÀNH THẬT!', '讠, speech, is there. Write 成 on the right: 诚, sincere. 诚 + 实: HONEST!'), does: alone('apohonest') },
      { ch: '怀', word: '怀疑', only: PARTS.怀, say: V('忄 lòng có sẵn. Viết 不 bên phải: 怀, trong lòng. 怀 + 疑: NGHI NGỜ!', '忄, the heart, is there. Write 不 on the right: 怀, to hold inside. 怀 + 疑: to DOUBT!'), does: alone('apodoubt') },
    ],
    after: V('诚实 thì được 原谅, còn 怀疑 thì phải hỏi.', 'The 诚实 are 原谅, and what you 怀疑 you ask about.'),
  })),
  rv_s95b_read: sorting(readTo({
    who: 'sandy', name: V('Phiếu trong khay thư', 'Slips in the tray'), label: GO, button: HERE, words: ['原谅', '诚实', '怀疑'], row: SPOTS_B, next: 'rv_s95b_hear2',
    say: V('Ba phiếu nằm trong khay. Đọc từng phiếu: nó nói về hình nào?', 'Three slips lie in the tray. Read each one: which picture is it about?'),
    after: V('Ba phiếu, ba hình.', 'Three slips, three pictures.'),
    notices: [
      { line: 'rv_s95_forgive', words: ['原谅'], need: 'forgive', meant: LINE_B.forgive, said: V('Đúng: xin được tha thứ! Phiếu tiếp theo.', 'Right: asking to be forgiven! Next slip.') },
      { line: 'rv_s95_honest', words: ['诚实'], need: 'honest', meant: LINE_B.honest, said: V('Đúng: thật thà! Còn một phiếu.', 'Right: honest! One left.') },
      { line: 'rv_s95_doubt', words: ['怀疑'], need: 'doubt', meant: LINE_B.doubt, said: V('', '') },
    ],
  })),
  rv_s95b_hear2: sorting(heard(RADIO, hearFour({
    row: SPOTS_B, calls: SPOT_CALLS_B, next: 'rv_s95b_say', name: () => RADIO, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Chú phát thanh đọc to các phiếu. Nghe rồi tới đúng hình!', 'The host reads the slips aloud. Listen, and go to the right picture!'),
    after: V('Ai thật thà, ai đang nghi, bạn nghe ra cả.', 'You heard who is honest and who doubts.'),
  }))),
  rv_s95b_say: sorting(counted(() => { turnB = 0; }, errands(beside(askB), {
    who: 'wukong', words: ['对不起', '刚才', '误会', '他', '故意', '迟到', '请', '原谅', '我'], whole: true, next: 'rv_s95b_ink2',
    after: V('Xin lỗi, giải thích, xin tha thứ: đủ cả rồi.', 'Sorry, the reason, the plea: all said.'), rounds: ASKS_B,
  }))),
  rv_s95b_ink2: sorting(mend({
    who: 'tripitaka', words: ['原谅', '诚实', '怀疑', '故意'], hide: true, next: 'rv_s95b_fact',
    get only() { return { 谅: PARTS.谅, 诚: PARTS.诚, 怀: PARTS.怀, 故: PARTS.故 }; },
    holes: [
      { hz: '原谅', at: 1, caption: V('tha thứ', 'to forgive'), line: '原谅' },
      { hz: '诚实', at: 0, caption: V('thành thật', 'honest'), line: '诚实' },
      { hz: '怀疑', at: 0, caption: V('nghi ngờ', 'to doubt'), line: '怀疑' },
      { hz: '故意', at: 0, caption: V('cố ý', 'on purpose'), line: '故意' },
    ],
    say: i => [V('Viết lại lời trong thư từ trí nhớ! “THA THỨ”: chữ cuối, 谅.', 'Write the letter’s words from memory! “TO FORGIVE”: the last character, 谅.'), V('“THÀNH THẬT”: chữ đầu, 诚.', '“HONEST”: the first character, 诚.'), V('“NGHI NGỜ”: chữ đầu, 怀.', '“TO DOUBT”: the first character, 怀.'), V('“CỐ Ý”: chữ đầu, 故.', '“ON PURPOSE”: the first character, 故.')][i],
    after: V('Chữ đủ rồi. Giờ xem chuyện gì thật sự xảy ra.', 'The words are back. Now, what really happened?'),
  })),
  rv_s95b_fact: sorting(FACT),
  rv_s95b_order: sorting(AFTER),
  rv_s95b_give: sorting(GIVE),
  rv_s95b_pig: sorting(readable(lies({
    words: ['故意', '误会', '诚实', '怀疑'], next: 'rv_s95b_end',
    say: V('Bát Giới làm chứng. Khớp thì tới 对, không khớp thì tới 不对!', 'Pigsy gives evidence. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới thề hắn rất thành thật, rồi giấu cái bánh sau lưng.', 'Pigsy swears he is honest, then hides a bun behind his back.'),
    rounds: [
      { line: lineOf('rv_s95_late'), honest: true, words: ['故意'], no: V('Xe hỏng, đồng hồ muộn: 不是故意迟到 đúng!', 'A broken bus and a late clock: 不是故意迟到 is true!'), scene: () => show('apolate', 1.4, .1, .95) },
      { line: lineOf('rv_s95_mix'), honest: false, words: ['误会'], no: V('Đây là người đeo huy chương, chẳng ai hiểu lầm ai!', 'That is somebody with a medal, and nobody misunderstands!'), scene: () => show('aporace', 1.4, .1, .95) },
      { line: lineOf('rv_s95_doubt'), honest: false, words: ['怀疑'], no: V('Đây là hai người bắt tay làm hoà, không nghi ngờ gì!', 'Those two are making up, and doubt nothing!'), scene: () => show('apoforgive', 1.4, .1, .95) },
      { line: lineOf('rv_s95_honest'), honest: true, words: ['诚实'], no: V('Người trả lại ví: 诚实 đúng!', 'Somebody returns a purse: 诚实 is true!'), scene: () => show('apohonest', 1.4, .1, .95) },
    ],
  }))),
  rv_s95b_end: sorting({
    who: 'wukong', read: true, apart: true, next: 'rv_s95c_intro', watch: () => ROOM, card: () => wonCard(SORRY_B, g),
    enter: () => { show('aposorry', -2.6, -3, .95); radio(.2, -2.6, { r: .1, mood: 'cheer' }); post(2.6, -2.8, { r: -.4, mood: 'cheer' }); place(4.9, .6); tomorrow(...SORRY_B); sfx.win(); later(.6, () => say(lineOf('rv_s95_sent'))); },
    say: V('道歉送到了: lời xin lỗi đã đến nơi. Nhưng “đến nơi” có phải là “được nhận”? Nghỉ ở đây hay đi tiếp?', '道歉送到了: the apology is delivered. But is delivered the same as accepted? Rest here, or go on?'),
  }),
};

// ---- Chapter 95C: Ask a better question -----------------------------------------------------------------------------------------------------
const FOUR_C: Row = {
  found: one(0, 'apofound', 'Mũi tên chỉ đúng một người giữa đồng: 就是你.', 'An arrow points straight at one person: 就是你.', .9),
  forgot: one(1, 'apoforgot', 'Người gãi đầu, trong đầu trống trơn: 难道忘了.', 'Somebody scratches a head that is blank: 难道忘了.', .9),
  what: one(2, 'apowhat', 'Đồ đạc đổ lộn xộn, một dấu hỏi to: 究竟怎么回事.', 'Things knocked over and a big question mark: 究竟怎么回事.', .9),
  spare: spare(3),
};
const LINE_C = {
  found: V('我想找的人就是你: CHÍNH LÀ bạn.', '我想找的人就是你: it IS you.'),
  forgot: V('难道你忘了吗: CHẲNG LẼ bạn quên?', '难道你忘了吗: can you REALLY have forgotten?'),
  what: V('这件事究竟是怎么回事: RỐT CUỘC thế nào?', '这件事究竟是怎么回事: what ON EARTH happened?'),
  sure: V('他肯定会来: CHẮC CHẮN sẽ đến.', '他肯定会来: he will DEFINITELY come.'),
  hard: V('今天的考试确实难多了: QUẢ THẬT khó hơn.', '今天的考试确实难多了: it REALLY was harder.'),
  mm: V('嗯，我知道了: ỪM, tôi biết rồi.', '嗯，我知道了: MM, I see.'),
};
const CALLS_C: Call[] = [
  { need: 'forgot', words: ['难道'], short: 'rv_s95_forgot', full: 'rv_s95_forgot_not', meant: LINE_C.forgot },
  { need: 'what', words: ['究竟'], short: 'rv_s95_what', full: 'rv_s95_what_not', meant: LINE_C.what },
  { need: 'found', words: ['就是'], short: 'rv_s95_found', full: 'rv_s95_found_not', meant: LINE_C.found },
];
const SPOTS_C: Row = {
  sure: one(0, 'aposure', 'Trời nắng đẹp, người đang bước tới: 肯定会来.', 'A fine day, and somebody on the way: 肯定会来.', .9),
  hard: one(1, 'apohard', 'Tờ bài thi và giọt mồ hôi: 确实难多了.', 'An exam paper and drops of sweat: 确实难多了.', .9),
  spare: spare(2),
  mm: one(3, 'apomm', 'Người gật đầu, miệng bảo 嗯: 我知道了.', 'Somebody nods and says 嗯: 我知道了.', .9),
};
const SPOT_CALLS_C: Call[] = [
  { need: 'mm', words: ['嗯'], short: 'rv_s95_mm', full: 'rv_s95_mm_not', meant: LINE_C.mm },
  { need: 'sure', words: ['肯定'], short: 'rv_s95_sure', full: 'rv_s95_sure_not', meant: LINE_C.sure },
  { need: 'hard', words: ['确实'], short: 'rv_s95_hard', full: 'rv_s95_hard_not', meant: LINE_C.hard },
];

let turnC = 0;
const askC = (): void => { post(-3.6, .2, { r: .4, mood: turnC === 0 ? 'wave' : '' }); show((['apoforgot', 'aposure', 'apohard'] as const)[turnC] ?? 'apohard', 3.6, -.3, .7); };
const doC = acts(post, () => turnC, ['apoforgot', 'aposure', 'apohard']);
const actC = (_: string[], right: boolean): void => { doC(right); if (right) turnC++; };
const ASKS_C: Errand[] = [
  { slots: [['难道', '因为'], ['你', '鱼'], ['忘了吗', '飞了吗']], want: ['难道', '你', '忘了吗'], about: ['难道', '你', '忘'], line: lineOf('rv_s95_ask_forgot'), does: actC,
    say: V('Hỏi cho có vẻ ngạc nhiên: CHẲNG LẼ BẠN QUÊN RỒI SAO?', 'Ask in surprise: HAVE YOU REALLY FORGOTTEN?'), said: V('Đúng! Câu hỏi nghi ngờ. Giờ khẳng định một chuyện.', 'Right! A doubting question. Now state something.'),
    gag: got => told(got.join(''), `${{ 难道: 'Chẳng lẽ', 因为: 'Bởi vì' }[got[0]]} ${{ 你: 'bạn', 鱼: 'con cá' }[got[1]]} ${{ 忘了吗: 'quên rồi sao', 飞了吗: 'bay rồi sao' }[got[2]]}?`, `${{ 难道: 'Really', 因为: 'Because' }[got[0]]} ${{ 你: 'you', 鱼: 'the fish' }[got[1]]} ${{ 忘了吗: 'forgot', 飞了吗: 'flew' }[got[2]]}?`, [
      V('Câu hỏi thành câu giải thích dở dang. CHẲNG LẼ là 难道.', 'The question turns into half an explanation. Is that REALLY is 难道.'), V('Con cá quên thật rồi, nó chẳng nhớ gì. BẠN là 你.', 'The fish really has forgotten everything. YOU is 你.'), V('Cả làng ngẩng nhìn trời tìm con cá. QUÊN là 忘.', 'The village looks up for a flying fish. To FORGET is 忘.')], got, ['难道', '你', '忘了吗']) },
  { slots: [['他', '它'], ['肯定', '没'], ['会来', '会飞']], want: ['他', '肯定', '会来'], about: ['他', '肯定', '来'], line: lineOf('rv_s95_ask_sure'), does: actC,
    say: V('Khẳng định: CHẮC CHẮN ANH ẤY SẼ ĐẾN.', 'State it: HE WILL DEFINITELY COME.'), said: V('Đúng! Nói chắc như đinh. Còn một câu xác nhận.', 'Right! Said with certainty. One more to confirm.'),
    gag: got => told(got.join(''), `${{ 他: 'Anh ấy', 它: 'Nó' }[got[0]]} ${{ 肯定: 'chắc chắn', 没: 'không' }[got[1]]} ${{ 会来: 'sẽ đến', 会飞: 'biết bay' }[got[2]]}.`, `${{ 他: 'He', 它: 'It' }[got[0]]} ${{ 肯定: 'definitely', 没: 'did not' }[got[1]]} ${{ 会来: 'come', 会飞: 'fly' }[got[2]]}.`, [
      V('Cái ghế được hẹn đến dự tiệc. ANH ẤY là 他.', 'A chair is expected at the party. HE is 他.'), V('Bà đưa thư tưởng anh ấy không đến. CHẮC CHẮN là 肯定.', 'The postwoman thinks he will not. DEFINITELY is 肯定.'), V('Anh ấy bay đến thật, làm rối cả sân. ĐẾN là 来.', 'He flies in and ruins the yard. To COME is 来.')], got, ['他', '肯定', '会来']) },
  { slots: [['今天的考试', '今天的午饭'], ['确实', '难道'], ['很难', '很好吃']], want: ['今天的考试', '确实', '很难'], about: ['考试', '确实', '难'], line: lineOf('rv_s95_ask_hard'), does: actC,
    say: V('Đồng tình: BÀI THI HÔM NAY QUẢ THẬT RẤT KHÓ.', 'Agree: TODAY’S EXAM REALLY WAS HARD.'),
    gag: got => told(got.join(''), `${{ 今天的考试: 'Bài thi hôm nay', 今天的午饭: 'Cơm trưa hôm nay' }[got[0]]} ${{ 确实: 'quả thật', 难道: 'chẳng lẽ' }[got[1]]} ${{ 很难: 'rất khó', 很好吃: 'rất ngon' }[got[2]]}.`, `${{ 今天的考试: 'Today’s exam', 今天的午饭: 'Today’s lunch' }[got[0]]} ${{ 确实: 'really', 难道: 'surely not' }[got[1]]} was ${{ 很难: 'hard', 很好吃: 'tasty' }[got[2]]}.`, [
      V('Bát Giới khen cơm trưa khó nuốt. BÀI THI là 考试.', 'Pigsy calls lunch hard to swallow. The EXAM is 考试.'), V('Lời khẳng định lại thành câu nghi ngờ. QUẢ THẬT là 确实.', 'The statement turns into doubt. REALLY is 确实.'), V('Bài thi được khen ngon, ai đó đã nhai mất một góc. KHÓ là 难.', 'The exam is called tasty, and somebody has chewed a corner. HARD is 难.')], got, ['今天的考试', '确实', '很难']) },
];

type Kind = 'ask' | 'tick';
const TRAYS: Spot<Kind>[] = [
  { k: 'ask', x: -2, open: 'apoask', full: 'apoaskfull', is: V('Khay câu hỏi: còn đang hỏi.', 'The tray of questions: still asking.') },
  { k: 'tick', x: 2, open: 'apotick', full: 'apotickfull', is: V('Khay câu khẳng định: đã nói chắc.', 'The tray of statements: said for certain.') },
];
const SORTED: Told<Kind>[] = [
  { need: 'ask', key: 'rv_s95_q_letter', words: ['难道'], meant: V('难道你没有收到那封信吗: còn đang HỎI.', '难道你没有收到那封信吗: still ASKING.'), said: V('Đúng: câu hỏi! Còn ba câu.', 'Right: a question! Three to go.') },
  { need: 'tick', key: 'rv_s95_s_mine', words: ['确实'], meant: V('那封信确实是我写的: đã KHẲNG ĐỊNH.', '那封信确实是我写的: STATED for certain.'), said: V('Đúng: khẳng định! Còn hai câu.', 'Right: a statement! Two to go.') },
  { need: 'tick', key: 'rv_s95_s_me', words: ['就是'], meant: V('寄信的人就是我: đã KHẲNG ĐỊNH.', '寄信的人就是我: STATED for certain.'), said: V('Đúng: nói chắc! Còn một câu.', 'Right: certain! One left.') },
  { need: 'ask', key: 'rv_s95_q_what', words: ['究竟'], meant: V('那天究竟是谁在咳嗽: còn đang HỎI.', '那天究竟是谁在咳嗽: still ASKING.'), said: V('', '') },
];

const REPLY = boards({
  name: RADIO, who: radio, label: V('“嗯” nghĩa là gì ở đây?', 'What does “嗯” mean here?'), button: V('Nghĩa này', 'This meaning'), next: 'rv_s95c_pig', line: 'rv_s95_reply',
  say: V('Bà đưa thư đáp: 嗯，我知道了。Nghe hết câu rồi mới hiểu. Bà đã đồng ý chưa?', 'The postwoman answers: 嗯，我知道了。Hear the whole reply before you judge. Has she agreed?'),
  after: V('Bà đã nghe và còn đang nghĩ. “嗯” chưa phải là đồng ý.', 'She has heard and is still thinking. “嗯” is not yet a yes.'),
  boards: [
    { id: 'agree', what: 'apoagree', no: V('“嗯” mới là đã nghe. Câu sau còn nói: 我还要想一想!', '“嗯” only says she heard. She goes on: 我还要想一想!') },
    { id: 'heard', what: 'apolisten' },
    { id: 'deaf', what: 'apodeaf', no: V('Bà trả lời rồi, tức là đã nghe thấy.', 'She answered, so she heard it.') },
  ],
});

const THREE: Record<string, Step> = {
  rv_s95c_intro: well(halves(tell({
    who: 'villager', name: () => RADIO, line: () => 'rv_s95_question', next: 'rv_s95c_teach1', watch: ROOM,
    enter: () => { fresh(); show('apoask', -2.6, -3, .95); radio(.2, -2.6, { r: -.2, mood: 'wave' }); post(2.6, -2.8, { r: -.4 }); place(4.9, .7); },
    text: () => V('Bên giếng, chú phát thanh hỏi thẳng. Một câu hỏi dò khác hẳn một câu khẳng định.', 'By the well the host asks outright. A doubting question is not the same as a statement.'),
  }))),
  rv_s95c_teach1: well(teach({
    who: 'sandy', next: 'rv_s95c_signs',
    list: [
      { ch: '就', word: '就是', only: PARTS.就, say: V('京 có sẵn. Viết 尤 bên phải: 就, chính. 就 + 是: CHÍNH LÀ!', '京 is there. Write 尤 on the right: 就, exactly. 就 + 是: it IS exactly!'), does: alone('apofound') },
      { ch: '难', word: '难道', only: PARTS.难, say: V('又 có sẵn. Viết 隹 con chim bên phải: 难, khó. 难 + 道: CHẲNG LẼ!', '又 is there. Write 隹, a bird, on the right: 难, hard. 难 + 道: can it really be?'), does: alone('apoforgot') },
      { ch: '究', word: '究竟', only: PARTS.究, say: V('穴 cái hang có sẵn. Viết 九 ở dưới: 究, đến tận đáy. 究 + 竟: RỐT CUỘC!', '穴, a cave, is there. Write 九 below: 究, to the bottom. 究 + 竟: AFTER ALL!'), does: alone('apowhat') },
    ],
    after: V('难道 và 究竟 để hỏi, 就是 để nói chắc.', '难道 and 究竟 ask, and 就是 states.'),
  })),
  rv_s95c_signs: well(impostor({
    who: 'sandy', words: ['就是', '难道', '究竟', '诚实', '怀疑'], next: 'rv_s95c_hear1',
    say: V('Bát Giới ghi chú lên tường giếng, mỗi lượt sai một chữ. Chỗ nào?', 'Pigsy has chalked notes on the well, and each time one is wrong. Which one?'),
    after: V('Tường giếng đúng rồi. Giờ nghe nhé!', 'The notes are right. Now listen!'),
    rounds: [
      { said: V('Đúng! Chỉ đúng người là 就是. Thêm lượt nữa.', 'Right! Pointing right at someone is 就是. Once more.'), stands: [
        { hz: '难道', under: thing('apoforgot', .9), no: V('Gãi đầu ngạc nhiên: 难道 đúng rồi.', 'A puzzled scratch: 难道 is right.'), words: ['难道'] },
        { hz: '诚实', under: thing('apofound', .9), lies: true, truth: '就是', words: ['诚实', '就是'] },
        { hz: '究竟', under: thing('apowhat', .9), no: V('Đổ lộn và dấu hỏi: 究竟 đúng rồi.', 'A mess and a question mark: 究竟 is right.'), words: ['究竟'] },
      ] },
      { said: V('Đúng! Dấu hỏi to là 究竟. Lượt cuối.', 'Right! The big question is 究竟. Last one.'), stands: [
        { hz: '怀疑', under: thing('apowhat', .9), lies: true, truth: '究竟', words: ['怀疑', '究竟'] },
        { hz: '就是', under: thing('apofound', .9), no: V('Mũi tên chỉ đúng người: 就是 đúng rồi.', 'An arrow on the right person: 就是 is right.'), words: ['就是'] },
        { hz: '难道', under: thing('apoforgot', .9), no: V('Người quên gãi đầu: 难道 đúng rồi.', 'Somebody who forgot: 难道 is right.'), words: ['难道'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '就是', under: thing('apofound', .9), no: V('Chính người đó: 就是 đúng rồi.', 'That very person: 就是 is right.'), words: ['就是'] },
        { hz: '究竟', under: thing('apowhat', .9), no: V('Rốt cuộc là sao: 究竟 đúng rồi.', 'What on earth: 究竟 is right.'), words: ['究竟'] },
        { hz: '就是', under: thing('apoforgot', .9), lies: true, truth: '难道', words: ['就是', '难道'] },
      ] },
    ],
  })),
  rv_s95c_hear1: well(heard(POST, hearFour({
    row: FOUR_C, calls: CALLS_C, next: 'rv_s95c_ink1', name: () => POST, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Bà đưa thư nhắc ba câu. Nghe rồi tới đúng hình!', 'The postwoman says three sentences. Listen, and go to the right picture!'),
    after: V('Hỏi hay khẳng định, bạn nghe ra cả.', 'You can hear asking from stating.'),
  }))),
  rv_s95c_ink1: well(mend({
    who: 'tripitaka', words: ['就是', '难道', '究竟'], trace: true, hide: true, next: 'rv_s95c_teach2',
    get only() { return { 就: PARTS.就, 难: PARTS.难, 究: PARTS.究 }; },
    holes: [
      { hz: '就是', at: 0, caption: V('chính là', 'exactly'), line: '就是' },
      { hz: '难道', at: 0, caption: V('chẳng lẽ', 'really?'), line: '难道' },
      { hz: '究竟', at: 0, caption: V('rốt cuộc', 'after all'), line: '究竟' },
    ],
    say: i => [V('Phấn bị mưa làm nhoè! “CHÍNH LÀ”: chữ đầu, 就.', 'The rain has smeared the chalk! “EXACTLY”: the first character, 就.'), V('“CHẲNG LẼ”: chữ đầu, 难.', '“REALLY?”: the first character, 难.'), V('“RỐT CUỘC”: chữ đầu, 究.', '“AFTER ALL”: the first character, 究.')][i],
    after: V('Chữ rõ rồi. Giờ đến ba từ nói chắc và đáp lại.', 'The chalk is clear. Now three words for certainty and for answering.'),
  })),
  rv_s95c_teach2: well(teach({
    who: 'tripitaka', next: 'rv_s95c_read',
    list: [
      { ch: '肯', word: '肯定', only: PARTS.肯, say: V('止 ở trên có sẵn. Viết 月 ở dưới: 肯, đồng ý. 肯 + 定: CHẮC CHẮN!', '止 on top is there. Write 月 below: 肯, willing. 肯 + 定: DEFINITELY!'), does: alone('aposure') },
      { ch: '确', word: '确实', only: PARTS.确, say: V('石 đá có sẵn. Viết 角 bên phải: 确, chắc như đá. 确 + 实: QUẢ THẬT!', '石, stone, is there. Write 角 on the right: 确, firm as stone. 确 + 实: REALLY!'), does: alone('apohard') },
      { ch: '嗯', word: '嗯', only: PARTS.嗯, say: V('口 miệng có sẵn. Viết 恩 bên phải: 嗯, tiếng “ừm”, là đã nghe!', '口, a mouth, is there. Write 恩 on the right: 嗯, a “mm” that says you heard!'), does: alone('apomm') },
    ],
    after: V('嗯 là đã nghe, chưa hẳn đã đồng ý.', '嗯 says you heard, not that you agree.'),
  })),
  rv_s95c_read: well(readTo({
    who: 'sandy', name: V('Thư trên thành giếng', 'Letters on the well'), label: GO, button: HERE, words: ['肯定', '确实', '嗯'], row: SPOTS_C, next: 'rv_s95c_hear2',
    say: V('Ba lá thư đặt trên thành giếng. Đọc từng lá: nó nói về hình nào?', 'Three letters lie on the well. Read each one: which picture is it about?'),
    after: V('Ba lá thư về đúng chỗ.', 'All three letters are placed.'),
    notices: [
      { line: 'rv_s95_sure', words: ['肯定'], need: 'sure', meant: LINE_C.sure, said: V('Đúng: chắc chắn đến! Lá tiếp theo.', 'Right: sure to come! Next letter.') },
      { line: 'rv_s95_hard', words: ['确实'], need: 'hard', meant: LINE_C.hard, said: V('Đúng: khó thật! Còn một lá.', 'Right: really hard! One left.') },
      { line: 'rv_s95_mm', words: ['嗯'], need: 'mm', meant: LINE_C.mm, said: V('', '') },
    ],
  })),
  rv_s95c_hear2: well(heard(RADIO, hearFour({
    row: SPOTS_C, calls: SPOT_CALLS_C, next: 'rv_s95c_say', name: () => RADIO, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Chú phát thanh đọc to ba lá thư. Nghe rồi tới đúng hình!', 'The host reads the three letters aloud. Listen, and go to the right picture!'),
    after: V('Lá thư nào cũng đã nghe.', 'Every letter is heard.'),
  }))),
  rv_s95c_say: well(counted(() => { turnC = 0; }, errands(beside(askC), {
    who: 'wukong', words: ['难道', '你', '忘', '他', '肯定', '来', '考试', '确实', '难'], whole: true, next: 'rv_s95c_ink2',
    after: V('Hỏi, khẳng định, đồng tình: đủ cả ba kiểu nói.', 'Asking, stating, agreeing: all three ways.'), rounds: ASKS_C,
  }))),
  rv_s95c_ink2: well(mend({
    who: 'tripitaka', words: ['肯定', '确实', '嗯'], hide: true, next: 'rv_s95c_sort',
    get only() { return { 肯: PARTS.肯, 确: PARTS.确, 嗯: PARTS.嗯 }; },
    holes: [
      { hz: '肯定', at: 0, caption: V('chắc chắn', 'definitely'), line: '肯定' },
      { hz: '确实', at: 0, caption: V('quả thật', 'really'), line: '确实' },
      { hz: '嗯', at: 0, caption: V('ừm', 'mm'), line: '嗯' },
    ],
    say: i => [V('Viết lời đáp từ trí nhớ! “CHẮC CHẮN”: chữ đầu, 肯.', 'Write the replies from memory! “DEFINITELY”: the first character, 肯.'), V('“QUẢ THẬT”: chữ đầu, 确.', '“REALLY”: the first character, 确.'), V('“ỪM”: 嗯.', '“MM”: 嗯.')][i],
    after: V('Lời đáp đủ rồi. Giờ phân câu hỏi với câu khẳng định!', 'The replies are written. Now sort questions from statements!'),
  })),
  rv_s95c_sort: well(heard(POST, filling(TRAYS, SORTED, {
    label: V('Nghe rồi bỏ vào khay', 'Listen and sort'), words: ['难道', '确实', '就是', '究竟'], next: 'rv_s95c_reply', button: V('Bỏ vào đây', 'Put it here'), slip: 'apoblank',
    say: V('Bà đưa thư đọc bốn câu. Câu nào còn đang hỏi, câu nào đã nói chắc?', 'The postwoman reads four sentences. Which are still asking, and which state for certain?'),
    oops: V('Bát Giới bỏ nhầm khay, tờ giấy bay ra. Nghe lại nhé.', 'Pigsy files it wrong, and the slip flies out. Listen again.'), after: V('Hai câu hỏi, hai câu khẳng định, rạch ròi.', 'Two questions, two statements, well apart.'),
  }))),
  rv_s95c_reply: well(REPLY),
  rv_s95c_pig: well(readable(lies({
    words: ['难道', '肯定', '确实', '嗯'], next: 'rv_s95c_end',
    say: V('Bát Giới tường thuật lại. Khớp thì tới 对, không khớp thì tới 不对!', 'Pigsy reports it back. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới bảo “嗯” nghĩa là mời hắn ăn trưa. Không ai tin.', 'Pigsy says “嗯” means he is invited to lunch. Nobody believes him.'),
    rounds: [
      { line: lineOf('rv_s95_sure'), honest: true, words: ['肯定'], no: V('Trời đẹp, người đang đến: 肯定会来 đúng!', 'A fine day, somebody on the way: 肯定会来 is true!'), scene: () => show('aposure', 1.4, .1, .95) },
      { line: lineOf('rv_s95_forgot'), honest: true, words: ['难道'], no: V('Người gãi đầu vì quên: 难道你忘了 đúng!', 'A scratched head that forgot: 难道你忘了 is true!'), scene: () => show('apoforgot', 1.4, .1, .95) },
      { line: lineOf('rv_s95_hard'), honest: false, words: ['确实'], no: V('Đây là người gật đầu, chẳng có bài thi nào!', 'Somebody is nodding, and there is no exam!'), scene: () => show('apomm', 1.4, .1, .95) },
      { line: lineOf('rv_s95_mm'), honest: false, words: ['嗯'], no: V('Đây là tờ bài thi khó, không ai gật đầu cả!', 'That is a hard exam paper, and nobody nods!'), scene: () => show('apohard', 1.4, .1, .95) },
    ],
  }))),
  rv_s95c_end: well({
    who: 'wukong', read: true, apart: true, next: 'rv_s96a_intro', watch: () => ROOM, card: () => wonCard(SORRY_C, g),
    buttons: () => [{ text: V('Chơi lại chặng này', 'Play this stage again'), key: 'N', press: () => to('rv_s95a_intro') }],
    enter: () => { show('apolisten', -2.6, -3, .95); radio(.2, -2.6, { r: .1, mood: 'cheer' }); post(2.6, -2.8, { r: -.4, mood: 'cheer' }); place(4.9, .6); tomorrow(...SORRY_C); sfx.win(); later(.6, () => say(lineOf('rv_s95_home'))); },
    say: V('是谁最早想听雨声的: chú phát thanh chợt nhớ ai xin nghe tiếng mưa đầu tiên. Đó là cô giám đốc nhà trẻ mồ côi. Chơi lại, hay nghỉ ở đây?', '是谁最早想听雨声的: the host recalls who first asked to hear the rain. It was the director of a children’s home. Play again, or rest?'),
  }),
};

for (const [steps, from] of [[ONE, 'rv_s95a_intro'], [TWO, 'rv_s95b_intro'], [THREE, 'rv_s95c_intro']] as const) onMeadow(steps, from, V('Lời xin lỗi trong khay thư', 'The apology in the sorting tray'));
