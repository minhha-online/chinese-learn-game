// The nurse's weather board (design/stage-84-plan.md): Stage 84, the thirty-first of Land 4 (HSK 4).
// Chapter 84A points to the paper puppet, chapter 84B keeps body temperature and air temperature on two charts, and chapter 84C passes on what each patient says, in their own words.
// No step asks what to do about anybody's health: the nurse does that, off the stage.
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
import { filling, type Spot, type Told } from './land3stage47';
import { at, beside, readable } from './lost';
import { hour, later, onMeadow, place, put, tell, tomorrow } from './picnic';
import { halves } from './school';
import { ROOM, shine, thing } from './shop';
import { FOUR, hearFour, type Call, type Row } from './stop';

/** The new words of the three chapters (20 HSK 4 entries). */
export const WEATHER_A = ['鼻子', '胳膊', '皮肤', '全身', '肚子', '血', '心'];
export const WEATHER_B = ['体温', '体检', '大夫', '护士', '打针', '咳', '咳嗽'];
export const WEATHER_C = ['头痛', '痛', '难受', '受伤', '严重', '受不了'];

type Both = ReturnType<typeof V>;
const NURSE = V('Cô y tá', 'The nurse'), PUPPET = V('Con rối giấy', 'The paper puppet'), RADIO = V('Đài Làng Tiếng Vọng', 'Echo Village Radio');

/** In the village clinic, by day. */
const clinic = (s: Step): Step => { const { enter } = s; return at('ward')(Object.assign(s, { enter: () => { hour(.3); enter?.(); } })); };
/** Somebody else than the one who stands there is heard. */
const heard = (who: Both, s: Step): Step => Object.assign(s, { name: () => who });
type Put = (x: number, z: number, more?: Partial<Guest>) => void;
const nurse: Put = (x, z, more = {}) => put('nurse', x, z, more), pig: Put = (x, z, more = {}) => put('pigsy', x, z, more);
/** Shows one thing alone while a character is taught. */
const alone = (what: Thing, size = 1.05) => (): void => { clearCloth(); show(what, 0, -2, size); shine(); };
/** What a chapter's orders do: the nurse is glad when it is right, and Pigsy shows what was said when it is not. */
const acts = (turn: () => number, good: readonly Thing[], bad: Thing) => (right: boolean): void => {
  clearCloth(); if (right) nurse(-1.6, .3, { r: .4, mood: 'cheer' }); else pig(-1.5, .3, { r: .3, mood: 'sad' });
  show(right ? good[turn()] : bad, 1.2, 0, .9); poof(right);
};
/** A jar with a question mark stands among the things to listen for: nobody speaks of it. */
const spare = (i: number): Row[string] => one(i, 'bmspare', 'Cái lọ có dấu hỏi. Không ai nhắc tới nó.', 'A jar with a question mark. Nobody spoke of it.', .9);
const FIND = V('Nghe rồi tìm đúng hình', 'Listen and find the picture'), THIS = V('Hình này', 'This one'), MORE = V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.');
const GO = V('Đọc rồi tới đúng hình', 'Read and go there'), HERE = V('Đặt ở đây', 'Put it here');
const GOLD = [0xffc23a, 0xfff1cf, 0xff8a2a];

// ---- Chapter 84A: Point to the puppet ----------------------------------------------------------------------------------------------------------
const FOUR_A: Row = {
  skin: one(0, 'nbskin', 'Một người bôi kem giữa trời lạnh: 保护皮肤.', 'Somebody with a pot of cream in the cold: 保护皮肤.', .9),
  nose: one(1, 'nbnose', 'Một người mũi đỏ, cầm khăn giấy: 鼻子不舒服.', 'A red nose and a tissue: 鼻子不舒服.', .9),
  body: one(2, 'nbbody', 'Người chạy bộ, mồ hôi khắp người: 全身都是汗.', 'A runner, sweating all over: 全身都是汗.', .9),
  arm: one(3, 'nbarm', 'Một cánh tay đau sau trận bóng: 伤了右胳膊.', 'A sore arm after a ball game: 伤了右胳膊.', .9),
};
const LINE_A = {
  nose: V('我感冒了，鼻子不舒服: khó chịu ở MŨI.', '我感冒了，鼻子不舒服: the NOSE.'),
  arm: V('我昨天打球时伤了右胳膊: CÁNH TAY phải.', '我昨天打球时伤了右胳膊: the right ARM.'),
  skin: V('冬天要多喝水，保护皮肤: giữ gìn LÀN DA.', '冬天要多喝水，保护皮肤: protect the SKIN.'),
  body: V('跑步以后我全身都是汗: mồ hôi KHẮP NGƯỜI.', '跑步以后我全身都是汗: sweat over the WHOLE BODY.'),
  belly: V('现在肚子有点儿饿: cái BỤNG đói.', '现在肚子有点儿饿: a hungry STOMACH.'),
  blood: V('他的手受伤了，一直在流血: chảy MÁU.', '他的手受伤了，一直在流血: it bleeds, BLOOD.'),
  heart: V('妈妈的心终于放下了: LÒNG mẹ nhẹ nhõm.', '妈妈的心终于放下了: the mother’s HEART is at rest.'),
};
const CALLS_A: Call[] = [
  { need: 'nose', words: ['鼻子'], short: 'rv_s84_nose', full: 'rv_s84_nose_not', meant: LINE_A.nose },
  { need: 'body', words: ['全身'], short: 'rv_s84_body', full: 'rv_s84_body_not', meant: LINE_A.body },
  { need: 'arm', words: ['胳膊'], short: 'rv_s84_arm', full: 'rv_s84_arm_not', meant: LINE_A.arm },
  { need: 'skin', words: ['皮肤'], short: 'rv_s84_skin', full: 'rv_s84_skin_not', meant: LINE_A.skin },
];
const NOTES: Row = {
  spare: spare(0),
  blood: one(1, 'nbblood', 'Một bàn tay bị đứt, rỏ giọt đỏ: 一直在流血.', 'A cut hand with red drops: 一直在流血.', .9),
  heart: one(2, 'nbheart', 'Người mẹ thở phào bên đứa con: 心终于放下了.', 'A mother breathes out beside her child: 心终于放下了.', .9),
  belly: one(3, 'nbbelly', 'Một người ngồi trước cái bát gần trống: 肚子有点儿饿.', 'Somebody in front of an almost empty bowl: 肚子有点儿饿.', .9),
};
const NOTE_CALLS: Call[] = [
  { need: 'heart', words: ['心'], short: 'rv_s84_heart', full: 'rv_s84_heart_not', meant: LINE_A.heart },
  { need: 'belly', words: ['肚子'], short: 'rv_s84_belly', full: 'rv_s84_belly_not', meant: LINE_A.belly },
  { need: 'blood', words: ['血'], short: 'rv_s84_blood', full: 'rv_s84_blood_not', meant: LINE_A.blood },
];

let turnA = 0;
const askA = (): void => { nurse(-3.6, .2, { r: .4, mood: turnA === 0 ? 'wave' : '' }); show('nbpuppet', 3.6, -.3, .7); };
const doA = acts(() => turnA, ['nbnose', 'nbarm', 'nbbelly'], 'nbtwonose');
const actA = (_: string[], right: boolean): void => { doA(right); if (right) turnA++; };
const ASKS_A: Errand[] = [
  { slots: [['请指一指', '请吃一吃'], ['你的', '小猫的'], ['鼻子', '杯子']], want: ['请指一指', '你的', '鼻子'], about: ['指', '你', '鼻子'], line: lineOf('rv_s84_ask_nose'), does: actA,
    say: V('Cô y tá muốn biết con rối đau ở đâu. Nói: XIN CHỈ VÀO MŨI CỦA BẠN.', 'The nurse wants the puppet to show where it is. Say: PLEASE POINT TO YOUR NOSE.'), said: V('Đúng! Con rối chỉ vào mũi. Giờ tới cánh tay.', 'Right! The puppet points to its nose. Now the arm.'),
    gag: got => told(got.join(''), `${{ 请指一指: 'Xin chỉ vào', 请吃一吃: 'Xin ăn thử' }[got[0]]} ${{ 鼻子: 'mũi', 杯子: 'cái cốc' }[got[2]]} ${{ 你的: 'của bạn', 小猫的: 'của mèo con' }[got[1]]}.`, `${{ 请指一指: 'Please point to', 请吃一吃: 'Please taste' }[got[0]]} ${{ 你的: 'your', 小猫的: 'the kitten’s' }[got[1]]} ${{ 鼻子: 'nose', 杯子: 'cup' }[got[2]]}.`, [
      V('Con rối há miệng cắn thử, giấy rách một góc. CHỈ VÀO là 指.', 'The puppet takes a bite, and the paper tears. To POINT is 指.'), V('Con mèo nhảy lên bàn, chìa cái mũi ướt ra. CỦA BẠN là 你的.', 'A cat jumps on the table and offers its wet nose. YOUR is 你的.'), V('Bát Giới bưng cái cốc tới, đổ cả nước lên con rối. MŨI là 鼻子.', 'Pigsy brings a cup and pours it over the puppet. A NOSE is 鼻子.')], got, ['请指一指', '你的', '鼻子']) },
  { slots: [['请把右', '请把左'], ['胳膊', '帽子'], ['放下来', '吃下去']], want: ['请把右', '胳膊', '放下来'], about: ['右', '胳膊', '放'], line: lineOf('rv_s84_ask_arm'), does: actA,
    say: V('Con rối giơ tay mãi, mỏi rồi. Nói: XIN HẠ CÁNH TAY PHẢI XUỐNG.', 'The puppet has held its arm up too long. Say: PLEASE PUT YOUR RIGHT ARM DOWN.'), said: V('Đúng! Tay hạ xuống. Còn một việc.', 'Right! Down comes the arm. One more.'),
    gag: got => told(got.join(''), `Xin ${{ 放下来: 'hạ', 吃下去: 'nuốt' }[got[2]]} ${{ 胳膊: 'cánh tay', 帽子: 'cái mũ' }[got[1]]} ${{ 请把右: 'bên phải', 请把左: 'bên trái' }[got[0]]} xuống.`, `Please ${{ 放下来: 'put down', 吃下去: 'swallow' }[got[2]]} the ${{ 请把右: 'right', 请把左: 'left' }[got[0]]} ${{ 胳膊: 'arm', 帽子: 'hat' }[got[1]]}.`, [
      V('Con rối hạ tay trái, tay phải vẫn giơ như chào. BÊN PHẢI là 右.', 'The left arm comes down, and the right one still waves. RIGHT is 右.'), V('Cái mũ rơi bộp, cánh tay vẫn ở trên trời. CÁNH TAY là 胳膊.', 'The hat drops with a plop, and the arm stays up. An ARM is 胳膊.'), V('Bát Giới há mồm định nuốt luôn cánh tay giấy! HẠ XUỐNG là 放下来.', 'Pigsy opens wide to swallow the paper arm! To PUT DOWN is 放下来.')], got, ['请把右', '胳膊', '放下来']) },
  { slots: [['请把纸', '请把鱼'], ['放在', '扔在'], ['肚子上', '桌子下']], want: ['请把纸', '放在', '肚子上'], about: ['纸', '放', '肚子'], line: lineOf('rv_s84_ask_belly'), does: actA,
    say: V('Còn tờ nhãn “bụng”. Nói: XIN ĐẶT TỜ GIẤY LÊN BỤNG.', 'The label for the stomach is left. Say: PLEASE PUT THE PAPER ON THE STOMACH.'),
    gag: got => told(got.join(''), `Xin ${{ 放在: 'đặt', 扔在: 'ném' }[got[1]]} ${{ 请把纸: 'tờ giấy', 请把鱼: 'con cá' }[got[0]]} ${{ 肚子上: 'lên bụng', 桌子下: 'xuống gầm bàn' }[got[2]]}.`, `Please ${{ 放在: 'put', 扔在: 'throw' }[got[1]]} the ${{ 请把纸: 'paper', 请把鱼: 'fish' }[got[0]]} ${{ 肚子上: 'on the stomach', 桌子下: 'under the table' }[got[2]]}.`, [
      V('Con cá quẫy trên con rối, ướt cả bụng giấy. GIẤY là 纸.', 'A fish flaps about on the puppet and soaks it. PAPER is 纸.'), V('Tờ giấy bay vèo trúng trán cô y tá. ĐẶT là 放.', 'The paper flies across and hits the nurse on the forehead. To PUT is 放.'), V('Tờ nhãn nằm dưới gầm bàn, con mèo ngồi đè lên. BỤNG là 肚子.', 'The label lies under the table, and the cat sits on it. The STOMACH is 肚子.')], got, ['请把纸', '放在', '肚子上']) },
];

type Part = 'nose' | 'arm' | 'belly' | 'skin';
const PARTS_AT: Spot<Part>[] = [
  { k: 'arm', x: -4.2, open: 'nbqparm', full: 'nblparm', is: V('Vòng tròn này quanh cánh tay.', 'This ring is round the arm.') },
  { k: 'belly', x: -1.4, open: 'nbqpbelly', full: 'nblpbelly', is: V('Vòng tròn này ở bụng.', 'This ring is on the stomach.') },
  { k: 'skin', x: 1.4, open: 'nbqpskin', full: 'nblpskin', is: V('Vòng tròn này quanh những nốt trên da.', 'This ring is round some spots on the skin.') },
  { k: 'nose', x: 4.2, open: 'nbqpnose', full: 'nblpnose', is: V('Vòng tròn này quanh cái mũi.', 'This ring is round the nose.') },
];
const SHOWS: Told<Part>[] = [
  { need: 'nose', key: 'rv_s84_to_nose', words: ['鼻子'], meant: V('我的鼻子有点儿不舒服: khó chịu ở MŨI.', '我的鼻子有点儿不舒服: the NOSE.'), said: V('Đúng: nhãn mũi vào chỗ! Con rối kể tiếp.', 'Right: the nose label is on! The puppet goes on.') },
  { need: 'belly', key: 'rv_s84_to_belly', words: ['肚子'], meant: V('我的肚子现在很饿: cái BỤNG đói.', '我的肚子现在很饿: a hungry STOMACH.'), said: V('Đúng: cái bụng réo to thế! Còn hai nhãn.', 'Right: what a rumbling stomach! Two labels left.') },
  { need: 'arm', key: 'rv_s84_to_arm', words: ['胳膊'], meant: V('我的右胳膊有点儿疼: CÁNH TAY phải đau.', '我的右胳膊有点儿疼: the right ARM hurts.'), said: V('Đúng: nhãn cánh tay! Nhãn cuối cùng.', 'Right: the arm label! The last one.') },
  { need: 'skin', key: 'rv_s84_to_skin', words: ['皮肤'], meant: V('我的皮肤太干了: LÀN DA khô.', '我的皮肤太干了: dry SKIN.'), said: V('', '') },
];

const ONE: Record<string, Step> = {
  rv_s84a_intro: clinic(halves(tell({
    who: 'villager', name: () => NURSE, line: () => 'rv_s84_missing', next: 'rv_s84a_teach1', watch: ROOM,
    enter: () => { fresh(); show('nbriverside', -2.6, -3, .95); nurse(.2, -2.6, { r: -.2, mood: 'wave' }); show('nbpuppet', 2.4, -2.8, .7); place(4.9, .7); },
    text: () => V('Ở trạm y tế, cô y tá chìa tấm bản đồ: nhà ven sông chưa nhận được tin.', 'At the clinic the nurse holds up a map: the houses by the river got no message.'),
  }))),
  rv_s84a_teach1: clinic(teach({
    who: 'sandy', next: 'rv_s84a_signs',
    list: [
      { ch: '鼻', word: '鼻子', only: PARTS.鼻, say: V('自 ở trên có sẵn. Viết 畀 bên dưới: 鼻, cái mũi. 鼻 + 子: MŨI!', '自 is on top. Write 畀 under it: 鼻, a nose. 鼻 + 子: a NOSE!'), does: alone('nbnose') },
      { ch: '胳', word: '胳膊', only: PARTS.胳, say: V('月 (thịt, thân thể) có sẵn. Viết 各 bên phải: 胳. 胳膊 là CÁNH TAY!', '月, flesh, is there. Write 各 on the right: 胳. 胳膊 is an ARM!'), does: alone('nbarm') },
      { ch: '肤', word: '皮肤', only: PARTS.肤, say: V('月 có sẵn. Viết 夫 bên phải: 肤. 皮 lớp ngoài + 肤: LÀN DA!', '月 is there. Write 夫 on the right: 肤. 皮, the outer layer, + 肤: the SKIN!'), does: alone('nbskin') },
      { ch: '身', word: '全身', say: V('身: thân người đứng nghiêng. 全 cả + 身: TOÀN THÂN!', '身 is a body seen from the side. 全, all, + 身: the WHOLE BODY!'), does: alone('nbbody') },
    ],
    after: V('鼻子, 胳膊, 皮肤: cả ba đều ở trên 全身.', 'The 鼻子, the 胳膊 and the 皮肤 are all part of the 全身.'),
  })),
  rv_s84a_signs: clinic(impostor({
    who: 'sandy', words: ['鼻子', '胳膊', '皮肤', '全身', '工资', '粗心', '重点'], next: 'rv_s84a_hear1',
    say: V('Gió thổi bay các nhãn trên tường, mỗi lượt có một nhãn dán nhầm. Cái nào?', 'The wind has muddled the labels on the wall, and each time one is wrong. Which one?'),
    after: V('Nhãn đúng hết rồi. Giờ nghe con rối kể!', 'The labels are right. Now listen to the puppet!'),
    rounds: [
      { said: V('Đúng! Cái mũi đỏ là 鼻子. Thêm lượt nữa.', 'Right! The red nose is 鼻子. Once more.'), stands: [
        { hz: '胳膊', under: thing('nbarm', .9), no: V('Cánh tay đau: 胳膊 đúng rồi.', 'A sore arm: 胳膊 is right.'), words: ['胳膊'] },
        { hz: '粗心', under: thing('nbnose', .9), lies: true, truth: '鼻子', words: ['粗心', '鼻子'] },
        { hz: '皮肤', under: thing('nbskin', .9), no: V('Bôi kem giữ da: 皮肤 đúng rồi.', 'Cream for the skin: 皮肤 is right.'), words: ['皮肤'] },
      ] },
      { said: V('Đúng! Mồ hôi khắp người là 全身. Lượt cuối.', 'Right! Sweat from head to foot is 全身. Last one.'), stands: [
        { hz: '鼻子', under: thing('nbnose', .9), no: V('Mũi đỏ vì cảm: 鼻子 đúng rồi.', 'A nose red with a cold: 鼻子 is right.'), words: ['鼻子'] },
        { hz: '皮肤', under: thing('nbskin', .9), no: V('Lọ kem và làn da: 皮肤 đúng rồi.', 'A pot of cream and skin: 皮肤 is right.'), words: ['皮肤'] },
        { hz: '重点', under: thing('nbbody', .9), lies: true, truth: '全身', words: ['重点', '全身'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '工资', under: thing('nbarm', .9), lies: true, truth: '胳膊', words: ['工资', '胳膊'] },
        { hz: '全身', under: thing('nbbody', .9), no: V('Người chạy đẫm mồ hôi: 全身 đúng rồi.', 'A runner all in a sweat: 全身 is right.'), words: ['全身'] },
        { hz: '鼻子', under: thing('nbnose', .9), no: V('Cái mũi: 鼻子 đúng rồi.', 'The nose: 鼻子 is right.'), words: ['鼻子'] },
      ] },
    ],
  })),
  rv_s84a_hear1: clinic(heard(PUPPET, hearFour({
    row: FOUR_A, calls: CALLS_A, next: 'rv_s84a_ink1', name: () => PUPPET, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Con rối giấy kể chuyện mình. Nghe rồi tới đúng hình!', 'The paper puppet tells its troubles. Listen, and go to the right picture!'),
    after: V('Bốn câu, bốn chỗ trên người, không nhầm chỗ nào!', 'Four lines, four parts of a body, and none mixed up!'),
  }))),
  rv_s84a_ink1: clinic(mend({
    who: 'tripitaka', words: ['鼻子', '胳膊', '皮肤', '全身'], trace: true, hide: true, next: 'rv_s84a_teach2',
    get only() { return { 鼻: PARTS.鼻, 胳: PARTS.胳, 肤: PARTS.肤 }; },
    holes: [
      { hz: '鼻子', at: 0, caption: V('cái mũi', 'a nose'), line: '鼻子' },
      { hz: '胳膊', at: 0, caption: V('cánh tay', 'an arm'), line: '胳膊' },
      { hz: '皮肤', at: 1, caption: V('làn da', 'skin'), line: '皮肤' },
      { hz: '全身', at: 1, caption: V('toàn thân', 'the whole body'), line: '全身' },
    ],
    say: i => [V('Sơ đồ bị nhòe! “MŨI”: chữ đầu, 鼻.', 'The diagram is smudged! “A NOSE”: the first character, 鼻.'), V('“CÁNH TAY”: chữ đầu, 胳.', '“AN ARM”: the first character, 胳.'), V('“LÀN DA”: chữ cuối, 肤.', '“SKIN”: the last character, 肤.'), V('“TOÀN THÂN”: chữ cuối, 身.', '“THE WHOLE BODY”: the last character, 身.')][i],
    after: V('Sơ đồ đọc được rồi. Con rối còn chuyện bên trong nữa!', 'The diagram can be read. The puppet has more to tell, from inside!'),
  })),
  rv_s84a_teach2: clinic(teach({
    who: 'tripitaka', next: 'rv_s84a_read',
    list: [
      { ch: '肚', word: '肚子', only: PARTS.肚, say: V('月 có sẵn. Viết 土 bên phải: 肚, cái bụng. 肚 + 子: BỤNG!', '月 is there. Write 土 on the right: 肚, a belly. 肚 + 子: the STOMACH!'), does: alone('nbbelly') },
      { ch: '血', word: '血', say: V('Một chiếc đĩa 皿 đựng một giọt: 血, MÁU. Khi nói đọc là xiě.', 'A dish, 皿, with one drop in it: 血, BLOOD. In talk it is read xiě.'), does: alone('nbblood') },
      { ch: '心', word: '心', say: V('心: trái tim. Cũng là LÒNG người: yên lòng, lo lòng.', '心 is the HEART, and one’s feelings too.'), does: alone('nbheart') },
    ],
    after: V('肚子 đói, 血 chảy, 心 lo: con rối kể đủ cả.', 'A hungry 肚子, flowing 血, a worried 心: the puppet tells it all.'),
  })),
  rv_s84a_read: clinic(readTo({
    who: 'sandy', name: V('Giấy cài trên sơ đồ', 'Notes pinned to the diagram'), label: GO, button: HERE, words: ['肚子', '血', '心'], row: NOTES, next: 'rv_s84a_hear2',
    say: V('Ba mẩu giấy cài trên sơ đồ. Đọc từng mẩu: nó nói về hình nào?', 'Three notes are pinned to the diagram. Read each one: which picture is it about?'),
    after: V('Ba mẩu giấy về đúng chỗ rồi!', 'All three notes are where they belong!'),
    notices: [
      { line: 'rv_s84_belly', words: ['肚子'], need: 'belly', meant: LINE_A.belly, said: V('Đúng: cái bát gần trống! Mẩu tiếp theo.', 'Right: the nearly empty bowl! Next note.') },
      { line: 'rv_s84_blood', words: ['血'], need: 'blood', meant: LINE_A.blood, said: V('Đúng: bàn tay chảy máu! Còn một mẩu.', 'Right: the bleeding hand! One left.') },
      { line: 'rv_s84_heart', words: ['心'], need: 'heart', meant: LINE_A.heart, said: V('', '') },
    ],
  })),
  rv_s84a_hear2: clinic(heard(NURSE, hearFour({
    row: NOTES, calls: NOTE_CALLS, next: 'rv_s84a_say', name: () => NURSE, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Cô y tá đọc lại các mẩu giấy. Nghe rồi tới đúng hình!', 'The nurse reads the notes aloud. Listen, and go to the right picture!'),
    after: V('Nghe là nhận ra ngay!', 'You know them by ear!'),
  }))),
  rv_s84a_say: clinic(counted(() => { turnA = 0; }, errands(beside(askA), {
    who: 'wukong', words: ['指', '你', '鼻子', '右', '胳膊', '放', '纸', '肚子'], whole: true, next: 'rv_s84a_ink2',
    after: V('Con rối chỉ mũi, hạ tay, giữ nhãn trên bụng.', 'The puppet points, lowers its arm and holds the label on its stomach.'), rounds: ASKS_A,
  }))),
  rv_s84a_ink2: clinic(mend({
    who: 'tripitaka', words: ['肚子', '血', '心', '胳膊'], hide: true, next: 'rv_s84a_marks',
    get only() { return { 肚: PARTS.肚, 胳: PARTS.胳 }; },
    holes: [
      { hz: '肚子', at: 0, caption: V('cái bụng', 'the stomach'), line: '肚子' },
      { hz: '血', at: 0, caption: V('máu', 'blood'), line: '血' },
      { hz: '心', at: 0, caption: V('trái tim, tấm lòng', 'the heart'), line: '心' },
      { hz: '胳膊', at: 0, caption: V('cánh tay', 'an arm'), line: '胳膊' },
    ],
    say: i => [V('Viết nhãn mới từ trí nhớ! “BỤNG”: chữ đầu, 肚.', 'Write new labels from memory! “THE STOMACH”: the first character, 肚.'), V('“MÁU”: 血.', '“BLOOD”: 血.'), V('“TIM, LÒNG”: 心.', '“THE HEART”: 心.'), V('“CÁNH TAY”: chữ đầu, 胳.', '“AN ARM”: the first character, 胳.')][i],
    after: V('Nhãn mới đủ rồi. Giờ dán lên đúng chỗ!', 'The new labels are ready. Now put them in the right places!'),
  })),
  rv_s84a_marks: clinic(heard(PUPPET, filling(PARTS_AT, SHOWS, {
    label: V('Nghe rồi chỉ đúng chỗ', 'Listen and point to the part'), words: ['鼻子', '肚子', '胳膊', '皮肤'], next: 'rv_s84a_pig', button: V('Dán nhãn ở đây', 'Label this one'), slip: 'nbtwonose',
    say: V('Bốn sơ đồ còn trống nhãn. Con rối tả chỗ nào thì tới sơ đồ ấy!', 'Four diagrams have no label yet. Go to the one the puppet describes!'),
    oops: V('Ơ, con rối mọc thêm một cái mũi! Nghe lại nhé.', 'Oh, the puppet grows a second nose! Listen again.'), after: V('Bốn nhãn đều đúng chỗ!', 'All four labels are in their places!'),
  }))),
  rv_s84a_pig: clinic(readable(lies({
    words: ['鼻子', '血', '皮肤', '心'], next: 'rv_s84a_end',
    say: V('Bát Giới đọc chú thích dưới từng hình. Khớp thì tới 对, không khớp thì tới 不对!', 'Pigsy reads out the caption under each picture. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới hỏi bụng tròn có cần nhãn không. Cô y tá bảo: để mai.', 'Pigsy asks if his round belly needs a label. The nurse says: tomorrow.'),
    rounds: [
      { line: lineOf('rv_s84_nose'), honest: true, words: ['鼻子'], no: V('Mũi đỏ và khăn giấy: 鼻子不舒服 nói đúng!', 'A red nose and a tissue: 鼻子不舒服 is true!'), scene: () => show('nbnose', 1.4, .1, .95) },
      { line: lineOf('rv_s84_blood'), honest: false, words: ['血'], no: V('Đây là người mẹ thở phào, đâu có ai chảy máu!', 'That is a mother breathing out, and nobody is bleeding!'), scene: () => show('nbheart', 1.4, .1, .95) },
      { line: lineOf('rv_s84_skin'), honest: false, words: ['皮肤'], no: V('Đây là người chạy bộ đẫm mồ hôi, đâu phải ngày đông bôi kem!', 'That is a runner in a sweat, and not cream on a winter day!'), scene: () => show('nbbody', 1.4, .1, .95) },
      { line: lineOf('rv_s84_heart'), honest: true, words: ['心'], no: V('Mẹ thấy con không sao: 心终于放下了 nói đúng!', 'The mother sees her child is all right: 心终于放下了 is true!'), scene: () => show('nbheart', 1.4, .1, .95) },
    ],
  }))),
  rv_s84a_end: clinic({
    who: 'wukong', read: true, apart: true, next: 'rv_s84b_intro', watch: () => ROOM, card: () => wonCard(WEATHER_A, g),
    enter: () => { show('nbpuppet', -2.4, -3, .95); nurse(.2, -2.6, { r: .1, mood: 'cheer' }); place(4.9, .6); tomorrow(...WEATHER_A); sfx.win(); later(.6, () => say(lineOf('rv_s84_labelled'))); },
    say: V('图上的名字都写对了: sơ đồ đã đủ nhãn. Con rối chỉ còn một cái mũi. Nghỉ ở đây hay đi tiếp?', '图上的名字都写对了: the diagram is labelled, and the puppet has one nose again. Rest here, or go on?'),
  }),
};

// ---- Chapter 84B: Two scales --------------------------------------------------------------------------------------------------------------------
const FOUR_B: Row = {
  nurse: one(0, 'nbnurse', 'Một cô y tá đội mũ trắng ngồi cạnh bệnh nhân: 护士很耐心.', 'A nurse in a white cap sits by a patient: 护士很耐心.', .9),
  temp: one(1, 'nbtemp', 'Bác sĩ cầm nhiệt kế đo cho một người: 测体温.', 'A doctor holds a thermometer to somebody: 测体温.', .9),
  doctor: one(2, 'nbdoctor', 'Bác sĩ bảo người bệnh nằm nghỉ: 大夫说多休息.', 'A doctor tells somebody to rest: 大夫说多休息.', .9),
  check: one(3, 'nbcheck', 'Bố mẹ đứng trước tờ phiếu đã đánh dấu: 每年去体检.', 'A father and mother before a ticked form: 每年去体检.', .9),
};
const LINE_B = {
  temp: V('医生先帮他测了体温: đo THÂN NHIỆT.', '医生先帮他测了体温: taking a TEMPERATURE.'),
  check: V('我父母每年都会去体检: đi KHÁM SỨC KHỎE.', '我父母每年都会去体检: a CHECKUP.'),
  doctor: V('大夫说他只需要多休息几天: lời BÁC SĨ.', '大夫说他只需要多休息几天: the DOCTOR’s words.'),
  nurse: V('那位护士对我们非常耐心: cô Y TÁ.', '那位护士对我们非常耐心: the NURSE.'),
  shot: V('孩子有点儿发烧，医生说需要打针: cần TIÊM.', '孩子有点儿发烧，医生说需要打针: an INJECTION.'),
  cough: V('他刚刚又咳了两声: vừa HO hai tiếng.', '他刚刚又咳了两声: he COUGHED twice.'),
  coughs: V('我弟弟晚上一直咳嗽: HO suốt buổi tối.', '我弟弟晚上一直咳嗽: COUGHING all evening.'),
};
const CALLS_B: Call[] = [
  { need: 'temp', words: ['体温'], short: 'rv_s84_measure', full: 'rv_s84_measure_not', meant: LINE_B.temp },
  { need: 'nurse', words: ['护士'], short: 'rv_s84_nurse', full: 'rv_s84_nurse_not', meant: LINE_B.nurse },
  { need: 'check', words: ['体检'], short: 'rv_s84_checkup', full: 'rv_s84_checkup_not', meant: LINE_B.check },
  { need: 'doctor', words: ['大夫'], short: 'rv_s84_doctor', full: 'rv_s84_doctor_not', meant: LINE_B.doctor },
];
const SLIPS: Row = {
  cough: one(0, 'nbcough', 'Một người ho hai tiếng: 咳了两声 (×2).', 'Somebody coughs twice: 咳了两声 (×2).', .9),
  night: one(1, 'nbnight', 'Trăng lên mà em nhỏ còn ho mãi: 晚上一直咳嗽.', 'The moon is up and a little boy keeps coughing: 晚上一直咳嗽.', .9),
  spare: spare(2),
  shot: one(3, 'nbshot', 'Người đang sốt và ống tiêm: 需要打针.', 'Somebody with a fever, and a syringe: 需要打针.', .9),
};
const SLIP_CALLS: Call[] = [
  { need: 'night', words: ['咳嗽'], short: 'rv_s84_coughs', full: 'rv_s84_coughs_not', meant: LINE_B.coughs },
  { need: 'shot', words: ['打针'], short: 'rv_s84_shot', full: 'rv_s84_shot_not', meant: LINE_B.shot },
  { need: 'cough', words: ['咳'], short: 'rv_s84_cough', full: 'rv_s84_cough_not', meant: LINE_B.cough },
];

let turnB = 0;
const askB = (): void => { nurse(-3.6, .2, { r: .4, mood: turnB === 0 ? 'wave' : '' }); show('nbcharts', 3.6, -.3, .7); };
const doB = acts(() => turnB, ['nbcheck', 'nbtemp', 'nbnight'], 'nbtwonose');
const actB = (_: string[], right: boolean): void => { doB(right); if (right) turnB++; };
const ASKS_B: Errand[] = [
  { slots: [['我们去', '我们搬'], ['医院', '剧院'], ['体检', '吃饭']], want: ['我们去', '医院', '体检'], about: ['去', '医院', '体检'], line: lineOf('rv_s84_ask_check'), does: actB,
    say: V('Một gia đình hỏi phải nói gì ở quầy. Nói: CHÚNG TÔI ĐI BỆNH VIỆN KHÁM SỨC KHỎE.', 'A family asks what to say at the desk. Say: WE ARE GOING TO THE HOSPITAL FOR A CHECKUP.'), said: V('Đúng! Họ có phiếu khám. Người tiếp theo.', 'Right! They get their forms. Next.'),
    gag: got => told(got.join(''), `${{ 我们去: 'Chúng tôi đi', 我们搬: 'Chúng tôi khiêng' }[got[0]]} ${{ 医院: 'bệnh viện', 剧院: 'nhà hát' }[got[1]]} ${{ 体检: 'khám sức khỏe', 吃饭: 'ăn cơm' }[got[2]]}.`, `${{ 我们去: 'We go to', 我们搬: 'We carry' }[got[0]]} the ${{ 医院: 'hospital', 剧院: 'theatre' }[got[1]]} to ${{ 体检: 'have a checkup', 吃饭: 'eat' }[got[2]]}.`, [
      V('Bát Giới vác cả trạm y tế lên lưng, giường bay tứ tung. ĐI là 去.', 'Pigsy lifts the whole clinic on his back, and beds fly. To GO is 去.'), V('Cả nhà ngồi xem kịch, chờ mãi không ai khám. BỆNH VIỆN là 医院.', 'The family sit at a play and wait to be examined. A HOSPITAL is 医院.'), V('Bát Giới dọn mâm cơm giữa phòng khám. KHÁM SỨC KHỎE là 体检.', 'Pigsy lays dinner in the middle of the clinic. A CHECKUP is 体检.')], got, ['我们去', '医院', '体检']) },
  { slots: [['请护士', '请小狗'], ['帮他', '帮猫'], ['测体温', '喝热汤']], want: ['请护士', '帮他', '测体温'], about: ['护士', '帮', '体温'], line: lineOf('rv_s84_ask_measure'), does: actB,
    say: V('Một ông lão thấy nóng người. Nói: NHỜ Y TÁ ĐO THÂN NHIỆT CHO ÔNG ẤY.', 'An old man feels hot. Say: PLEASE HAVE THE NURSE TAKE HIS TEMPERATURE.'), said: V('Đúng! Ba mươi bảy độ, ghi vào bảng thân nhiệt. Còn một ghi chú.', 'Right! Thirty-seven, on the body chart. One note left.'),
    gag: got => told(got.join(''), `Nhờ ${{ 请护士: 'y tá', 请小狗: 'chó con' }[got[0]]} ${{ 测体温: 'đo thân nhiệt', 喝热汤: 'uống canh nóng' }[got[2]]} ${{ 帮他: 'cho ông ấy', 帮猫: 'cho con mèo' }[got[1]]}.`, `Please have the ${{ 请护士: 'nurse', 请小狗: 'puppy' }[got[0]]} ${{ 测体温: 'take the temperature', 喝热汤: 'drink hot soup' }[got[2]]} for ${{ 帮他: 'him', 帮猫: 'the cat' }[got[1]]}.`, [
      V('Chó con ngậm nhiệt kế chạy vòng quanh. Y TÁ là 护士.', 'The puppy runs round with the thermometer in its mouth. A NURSE is 护士.'), V('Con mèo được đo, ông lão vẫn ngồi đợi. ÔNG ẤY là 他.', 'The cat is measured, and the old man still waits. HIM is 他.'), V('Bát Giới húp hết canh, rồi bảo mình mới là người nóng. ĐO THÂN NHIỆT là 测体温.', 'Pigsy drinks up the soup and says he is the hot one now. To TAKE A TEMPERATURE is 测体温.')], got, ['请护士', '帮他', '测体温']) },
  { slots: [['请记下', '请吃下'], ['他的', '小猫的'], ['咳嗽', '面条']], want: ['请记下', '他的', '咳嗽'], about: ['记', '他', '咳嗽'], line: lineOf('rv_s84_ask_note'), does: actB,
    say: V('Ông lão ho một tràng. Nói: XIN GHI LẠI CHUYỆN ÔNG ẤY HO.', 'The old man coughs and coughs. Say: PLEASE WRITE DOWN HIS COUGH.'),
    gag: got => told(got.join(''), `Xin ${{ 请记下: 'ghi lại', 请吃下: 'ăn hết' }[got[0]]} ${{ 咳嗽: 'cơn ho', 面条: 'mì sợi' }[got[2]]} ${{ 他的: 'của ông ấy', 小猫的: 'của mèo con' }[got[1]]}.`, `Please ${{ 请记下: 'write down', 请吃下: 'eat up' }[got[0]]} ${{ 他的: 'his', 小猫的: 'the kitten’s' }[got[1]]} ${{ 咳嗽: 'cough', 面条: 'noodles' }[got[2]]}.`, [
      V('Bát Giới nuốt luôn tờ ghi chú. GHI LẠI là 记下.', 'Pigsy swallows the note. To WRITE DOWN is 记下.'), V('Mèo con kêu meo meo được ghi là ho. CỦA ÔNG ẤY là 他的.', 'The kitten’s mewing is written down as a cough. HIS is 他的.'), V('Bảng theo dõi giờ toàn mì sợi. CƠN HO là 咳嗽.', 'The chart is now full of noodles. A COUGH is 咳嗽.')], got, ['请记下', '他的', '咳嗽']) },
];

/** The slips with one word gone: a number about a body, a number about the day, or a checkup. */
const COUNTS: Scene[] = [
  { strip: 'nbseqbody', start: '医生先帮他测了□。', want: '体温', signs: ['体温', '气温', '护士'], line: 'rv_s84_measure', words: ['体温'], about: V('Bác sĩ cầm nhiệt kế đứng cạnh một người đang mệt.', 'A doctor holds a thermometer beside somebody who is unwell.'), said: V('Đúng: đo trên người thì là 体温. Tờ tiếp theo.', 'Right: measured on a person, it is 体温. Next slip.'),
    oops: { 气温: ['nbseqair', V('气温 là nhiệt độ không khí, đọc ở nhiệt kế treo tường. Bác sĩ đo cho NGƯỜI: 体温!', '气温 is the air temperature, read off the wall. The doctor measures a PERSON: 体温!')], 护士: ['nbnurse', V('Bác sĩ đâu có “đo” cô y tá. Cái được đo là thân nhiệt: 体温!', 'The doctor does not “measure” a nurse. What is measured is 体温!')] } },
  { strip: 'nbseqair', start: '明天的□是三十五度。', want: '气温', signs: ['体温', '气温', '体检'], line: 'rv_s84_air', words: ['体温'], about: V('Mặt trời, mái nhà và nhiệt kế treo trên tường.', 'The sun, a roof and a thermometer on the wall.'), said: V('Đúng: của trời thì là 气温, không phải của ai cả. Tờ cuối.', 'Right: the day’s number is 气温, nobody’s own. Last slip.'),
    oops: { 体温: ['nbseqbody', V('体温 là nhiệt độ trên người. Ngày mai chưa ai đo được người cả: đây là 气温!', '体温 is the warmth of a body. This is tomorrow’s weather: 气温!')], 体检: ['nbseqyear', V('体检 là đi khám, đâu phải một con số ba mươi lăm độ!', '体检 is a checkup, and not a number of thirty-five degrees!')] } },
  { strip: 'nbseqyear', start: '我父母每年都会去□。', want: '体检', signs: ['气温', '体检', '护士'], line: 'rv_s84_checkup', words: ['体检'], about: V('Bố mẹ cầm tờ lịch đầu năm và tờ phiếu khám.', 'A father and mother with a new year’s calendar and a form.'), said: V('', ''),
    oops: { 气温: ['nbseqair', V('Không ai “đi nhiệt độ không khí” cả. Mỗi năm đi khám: 体检!', 'Nobody “goes to the air temperature”. A yearly visit is a 体检!')], 护士: ['nbnurse', V('Đi 护士 thì thiếu chữ quá. Đi khám sức khỏe là 去体检!', 'One does not “go to a nurse” like that. To go for a checkup is 去体检!')] } },
];

/** The two charts filled in: each number where it belongs. It asks for no word, so it counts for none. */
const CHARTS = [['same', -2.8], ['right', 0], ['swap', 2.8]] as const;
const chart: Step = {
  who: 'villager', name: () => NURSE, label: V('Bảng nào đúng?', 'Which pair is right?'), next: 'rv_s84b_pig', apart: true, watch: () => FOUR,
  get line() { return lineOf('rv_s84_chart'); },
  say: V('Bảng bên trái ghi về người, bảng bên phải ghi về trời. Cặp bảng nào khớp với câu vừa nghe?', 'The left chart is about a person and the right one about the day. Which pair fits the sentence you hear?'),
  after: V('Người một bảng, trời một bảng: hết đọc lẫn!', 'One chart for the body and one for the sky: no more mixing!'),
  enter: () => { clearCloth(); clearProps(); for (const [k, x] of CHARTS) show(`nbsay${k}`, x, -.7, .92); place(2.8, 4.8); },
  go: (): Target[] => CHARTS.map(([k, x]): Target => ({ x, z: 1.1, reach: 1.3, y: 3.4, id: k, button: V('Treo cặp này', 'Hang this pair'), ...k === 'right'
    ? { act: () => { clearCloth(); show('nbsayright', 0, -1.9, 1.1); nurse(-3.4, -1.3, { r: .4, mood: 'cheer' }); burst(0, 2, -1.2, 34, GOLD); solved(lineOf('rv_s84_apart')); } }
    : { no: k === 'swap' ? V('Đảo mất rồi: người thì ghi 35 độ mà trời lại 37! 体温 là 37, 气温 là 35.', 'The numbers are swapped: 35 for the person and 37 for the day! 体温 is 37 and 气温 is 35.') : V('Cả hai bảng đều ghi về người! Số 35 là của trời, phải ở bảng thời tiết.', 'Both charts are about a person! The 35 belongs to the day, on the weather chart.') } })),
};

const TWO: Record<string, Step> = {
  rv_s84b_intro: clinic(halves(tell({
    who: 'villager', name: () => NURSE, line: () => 'rv_s84_temp', next: 'rv_s84b_teach1', watch: ROOM,
    enter: () => { fresh(); show('nbcharts', -2.6, -3.2, .95); nurse(.2, -2.6, { r: -.2, mood: 'wave' }); show('nbradio', 2.4, -2.8, .9); place(4.9, .7); },
    text: () => V('Đài vừa đọc “trời ba mươi bảy độ”. Cô y tá lắc đầu: con số ấy đo trên người.', 'The radio announced “thirty-seven degrees today”. The nurse shakes her head: that was a person.'),
  }))),
  rv_s84b_teach1: clinic(teach({
    who: 'sandy', next: 'rv_s84b_signs',
    list: [
      { ch: '温', word: '体温', only: PARTS.温, say: V('氵 có sẵn. Viết phần bên phải: 温, ấm. 体 thân + 温: THÂN NHIỆT!', '氵 is there. Write the right side: 温, warm. 体, body, + 温: BODY TEMPERATURE!'), does: alone('nbtemp') },
      { ch: '检', word: '体检', only: PARTS.检, say: V('木 có sẵn. Viết bên phải: 检, kiểm tra. 体 + 检: KHÁM SỨC KHỎE!', '木 is there. Write the right side: 检, to check. 体 + 检: a CHECKUP!'), does: alone('nbcheck') },
      { ch: '夫', word: '大夫', say: V('夫: người đàn ông cài trâm. 大夫 đọc là dàifu: BÁC SĨ!', '夫 is a man with a pin in his hair. 大夫 is read dàifu: a DOCTOR!'), does: alone('nbdoctor') },
      { ch: '护', word: '护士', only: PARTS.护, say: V('扌 bàn tay có sẵn. Viết 户: 护, chăm giữ. 护 + 士 người: Y TÁ!', '扌, a hand, is there. Write 户: 护, to protect. 护 + 士, a person: a NURSE!'), does: alone('nbnurse') },
    ],
    after: V('大夫 và 护士 lo 体检, rồi ghi lại 体温.', 'The 大夫 and the 护士 run the 体检, and write down the 体温.'),
  })),
  rv_s84b_signs: clinic(impostor({
    who: 'sandy', words: ['体温', '体检', '大夫', '护士', '粗心', '重点', '加班'], next: 'rv_s84b_hear1',
    say: V('Các phiếu kẹp trên bảng bị lẫn, mỗi lượt có một phiếu dán sai. Cái nào?', 'The slips on the board are muddled, and each time one has the wrong label. Which one?'),
    after: V('Phiếu nào tên nấy. Giờ nghe máy ghi âm!', 'Every slip has its name. Now listen to the recorder!'),
    rounds: [
      { said: V('Đúng! Nhiệt kế đo người là 体温. Thêm lượt nữa.', 'Right! A thermometer on a person is 体温. Once more.'), stands: [
        { hz: '体检', under: thing('nbcheck', .9), no: V('Tờ phiếu đánh dấu đủ mục: 体检 đúng rồi.', 'A form with everything ticked: 体检 is right.'), words: ['体检'] },
        { hz: '护士', under: thing('nbnurse', .9), no: V('Mũ trắng cạnh bệnh nhân: 护士 đúng rồi.', 'A white cap beside a patient: 护士 is right.'), words: ['护士'] },
        { hz: '粗心', under: thing('nbtemp', .9), lies: true, truth: '体温', words: ['粗心', '体温'] },
      ] },
      { said: V('Đúng! Người đội mũ trắng là 护士. Lượt cuối.', 'Right! The one in the white cap is a 护士. Last one.'), stands: [
        { hz: '大夫', under: thing('nbdoctor', .9), no: V('Bác sĩ dặn nghỉ ngơi: 大夫 đúng rồi.', 'A doctor orders rest: 大夫 is right.'), words: ['大夫'] },
        { hz: '重点', under: thing('nbnurse', .9), lies: true, truth: '护士', words: ['重点', '护士'] },
        { hz: '体温', under: thing('nbtemp', .9), no: V('Đang đo nhiệt: 体温 đúng rồi.', 'A temperature being taken: 体温 is right.'), words: ['体温'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '护士', under: thing('nbnurse', .9), no: V('Cô y tá: 护士 đúng rồi.', 'The nurse: 护士 is right.'), words: ['护士'] },
        { hz: '加班', under: thing('nbcheck', .9), lies: true, truth: '体检', words: ['加班', '体检'] },
        { hz: '大夫', under: thing('nbdoctor', .9), no: V('Bác sĩ: 大夫 đúng rồi.', 'The doctor: 大夫 is right.'), words: ['大夫'] },
      ] },
    ],
  })),
  rv_s84b_hear1: clinic(heard(NURSE, hearFour({
    row: FOUR_B, calls: CALLS_B, next: 'rv_s84b_ink1', name: () => NURSE, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Máy ghi âm phát từng câu: câu nào về ai, về việc gì? Nghe rồi tới đúng hình!', 'The recorder plays one line at a time: who is it about, and what? Listen, and go to the right picture!'),
    after: V('Ai nói gì về ai, bạn phân ra hết!', 'You told them all apart!'),
  }))),
  rv_s84b_ink1: clinic(mend({
    who: 'tripitaka', words: ['体温', '体检', '大夫', '护士'], trace: true, hide: true, next: 'rv_s84b_teach2',
    get only() { return { 温: PARTS.温, 检: PARTS.检, 护: PARTS.护 }; },
    holes: [
      { hz: '体温', at: 1, caption: V('thân nhiệt', 'body temperature'), line: '体温' },
      { hz: '体检', at: 1, caption: V('khám sức khỏe', 'a checkup'), line: '体检' },
      { hz: '大夫', at: 1, caption: V('bác sĩ', 'a doctor'), line: '大夫' },
      { hz: '护士', at: 0, caption: V('y tá', 'a nurse'), line: '护士' },
    ],
    say: i => [V('Đầu các bảng bị mờ! “THÂN NHIỆT”: chữ cuối, 温.', 'The headings have faded! “BODY TEMPERATURE”: the last character, 温.'), V('“KHÁM SỨC KHỎE”: chữ cuối, 检.', '“A CHECKUP”: the last character, 检.'), V('“BÁC SĨ”: chữ cuối, 夫.', '“A DOCTOR”: the last character, 夫.'), V('“Y TÁ”: chữ đầu, 护.', '“A NURSE”: the first character, 护.')][i],
    after: V('Bảng có tên lại rồi. Còn mấy mẩu ghi về cơn ho.', 'The charts have their names back. Some notes about coughs are left.'),
  })),
  rv_s84b_teach2: clinic(teach({
    who: 'tripitaka', next: 'rv_s84b_read',
    list: [
      { ch: '针', word: '打针', only: PARTS.针, say: V('钅 kim loại có sẵn. Viết 十: 针, cây kim. 打 làm + 针: TIÊM!', '钅, metal, is there. Write 十: 针, a needle. 打, to do, + 针: to INJECT!'), does: alone('nbshot') },
      { ch: '咳', word: '咳', only: PARTS.咳, say: V('口 cái miệng có sẵn. Viết 亥 bên phải: 咳, HO!', '口, a mouth, is there. Write 亥 on the right: 咳, to COUGH!'), does: alone('nbcough') },
      { ch: '嗽', word: '咳嗽', only: PARTS.嗽, say: V('口束 có sẵn. Viết 欠 bên phải: 嗽. 咳嗽: ho, ho từng cơn!', '口 and 束 are there. Write 欠 on the right: 嗽. 咳嗽: a cough that goes on!'), does: alone('nbnight') },
    ],
    after: V('咳 một tiếng, 咳嗽 cả đêm. Còn 打针 thì để đại phu quyết.', 'One 咳, a night of 咳嗽, and whether to 打针 is for the doctor.'),
  })),
  rv_s84b_read: clinic(readTo({
    who: 'sandy', name: V('Ba mẩu ghi chép', 'Three notes'), label: GO, button: HERE, words: ['打针', '咳', '咳嗽'], row: SLIPS, next: 'rv_s84b_hear2',
    say: V('Ba mẩu ghi chép rơi khỏi sổ. Đọc từng mẩu: nó thuộc về hình nào?', 'Three notes fell out of the book. Read each one: which picture does it belong to?'),
    after: V('Ghi chép nào về trang nấy!', 'Every note is back on its page!'),
    notices: [
      { line: 'rv_s84_cough', words: ['咳'], need: 'cough', meant: LINE_B.cough, said: V('Đúng: hai tiếng ho! Mẩu tiếp theo.', 'Right: two coughs! Next note.') },
      { line: 'rv_s84_shot', words: ['打针'], need: 'shot', meant: LINE_B.shot, said: V('Đúng: sốt và ống tiêm! Còn một mẩu.', 'Right: a fever and a syringe! One left.') },
      { line: 'rv_s84_coughs', words: ['咳嗽'], need: 'night', meant: LINE_B.coughs, said: V('', '') },
    ],
  })),
  rv_s84b_hear2: clinic(heard(NURSE, hearFour({
    row: SLIPS, calls: SLIP_CALLS, next: 'rv_s84b_say', name: () => NURSE, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Người nhà gọi báo từng chuyện. Nghe rồi ghép đúng cơn ho, đúng việc!', 'The families call in, one at a time. Listen, and match the cough or the task!'),
    after: V('Cơn ho nào đúng lời báo ấy!', 'Every report has its cough!'),
  }))),
  rv_s84b_say: clinic(counted(() => { turnB = 0; }, errands(beside(askB), {
    who: 'wukong', words: ['去', '医院', '体检', '护士', '帮', '体温', '记', '他', '咳嗽'], whole: true, next: 'rv_s84b_ink2',
    after: V('Ai cũng nói được điều mình cần.', 'Everybody has said what they need.'), rounds: ASKS_B,
  }))),
  rv_s84b_ink2: clinic(mend({
    who: 'tripitaka', words: ['打针', '咳', '咳嗽', '体温'], hide: true, next: 'rv_s84b_count',
    get only() { return { 针: PARTS.针, 咳: PARTS.咳, 嗽: PARTS.嗽, 体: PARTS.体 }; },
    holes: [
      { hz: '打针', at: 1, caption: V('tiêm', 'to inject'), line: '打针' },
      { hz: '咳', at: 0, caption: V('ho (một tiếng)', 'to cough'), line: '咳' },
      { hz: '咳嗽', at: 1, caption: V('ho (từng cơn)', 'a cough that goes on'), line: '咳嗽' },
      { hz: '体温', at: 0, caption: V('thân nhiệt', 'body temperature'), line: '体温' },
    ],
    say: i => [V('Viết sổ theo dõi từ trí nhớ! “TIÊM”: chữ cuối, 针.', 'Write up the book from memory! “TO INJECT”: the last character, 针.'), V('“HO”: 咳.', '“TO COUGH”: 咳.'), V('“HO TỪNG CƠN”: chữ cuối, 嗽.', '“A COUGH THAT GOES ON”: the last character, 嗽.'), V('“THÂN NHIỆT”: chữ đầu, 体.', '“BODY TEMPERATURE”: the first character, 体.')][i],
    after: V('Sổ xong rồi. Giờ tách con số của người khỏi con số của trời!', 'The book is done. Now part the body’s numbers from the sky’s!'),
  })),
  rv_s84b_count: clinic(finishing(COUNTS, {
    who: 'sandy', name: () => V('Phiếu bị mất chữ', 'Slips with a word missing'), label: V('Chữ nào còn thiếu?', 'Which word is missing?'), words: ['体温', '体检'], next: 'rv_s84b_chart', ask: V('Chọn chữ còn thiếu!', 'Choose the missing word!'), size: .95, from: .45,
    after: V('Của người là 体温, của trời là 气温!', 'A body has 体温, and a day has 气温!'),
  })),
  rv_s84b_chart: clinic(chart),
  rv_s84b_pig: clinic(readable(lies({
    words: ['打针', '体温', '咳', '体检'], next: 'rv_s84b_end',
    say: V('Bát Giới đọc to từng phiếu. Khớp thì tới 对, không khớp thì tới 不对!', 'Pigsy reads out the slips. If one fits its picture, walk to 对. If not, to 不对!'),
    after: V('Bát Giới đòi đo xem mình đói bao nhiêu độ. Cô y tá cất nhiệt kế.', 'Pigsy wants to measure how many degrees hungry he is. The nurse puts the thermometer away.'),
    rounds: [
      { line: lineOf('rv_s84_shot'), honest: false, words: ['打针'], no: V('Đây là bố mẹ đi khám với tờ phiếu, không ai cần tiêm!', 'Those are parents at a checkup with a form, and nobody needs an injection!'), scene: () => show('nbcheck', 1.4, .1, .95) },
      { line: lineOf('rv_s84_measure'), honest: true, words: ['体温'], no: V('Bác sĩ đang cầm nhiệt kế: 测了体温 nói đúng!', 'The doctor holds a thermometer: 测了体温 is true!'), scene: () => show('nbtemp', 1.4, .1, .95) },
      { line: lineOf('rv_s84_cough'), honest: true, words: ['咳'], no: V('Người ấy ho hai tiếng: 咳了两声 nói đúng!', 'Somebody coughs twice: 咳了两声 is true!'), scene: () => show('nbcough', 1.4, .1, .95) },
      { line: lineOf('rv_s84_checkup'), honest: false, words: ['体检'], no: V('Đây là cô y tá ngồi cạnh bệnh nhân, đâu có bố mẹ đi khám!', 'That is a nurse beside a patient, and no parents at a checkup!'), scene: () => show('nbnurse', 1.4, .1, .95) },
    ],
  }))),
  rv_s84b_end: clinic({
    who: 'wukong', read: true, apart: true, next: 'rv_s84c_intro', watch: () => ROOM, card: () => wonCard(WEATHER_B, g),
    enter: () => { show('nbsayright', -2.6, -3, .95); nurse(.2, -2.6, { r: .1, mood: 'cheer' }); place(4.9, .6); tomorrow(...WEATHER_B); sfx.win(); later(.6, () => say(lineOf('rv_s84_apart'))); },
    say: V('两个表分开了: hai bảng đã tách riêng, đài không còn đọc lẫn. Nghỉ ở đây hay đi tiếp?', '两个表分开了: the two charts are apart, and the radio cannot mix them now. Rest here, or go on?'),
  }),
};

// ---- Chapter 84C: Report it accurately -----------------------------------------------------------------------------------------------------------
const FOUR_C: Row = {
  unwell: one(0, 'nbunwell', 'Người mũi đỏ, quàng khăn dưới đám mây: 头有点儿难受.', 'A red nose and a scarf under a cloud: 头有点儿难受.', .9),
  spare: spare(1),
  head: one(2, 'nbhead', 'Trăng còn đó mà người ta ôm đầu: 有点儿头痛.', 'The moon is still up and somebody holds their head: 有点儿头痛.', .9),
  pain: one(3, 'nbpain', 'Hai tay ôm bụng, có dấu chấm than: 肚子突然很痛.', 'Both hands on the stomach, with exclamation marks: 肚子突然很痛.', .9),
};
const LINE_C = {
  head: V('昨晚没睡好，现在有点儿头痛: hơi ĐAU ĐẦU.', '昨晚没睡好，现在有点儿头痛: a slight HEADACHE.'),
  pain: V('我的肚子突然很痛: bụng ĐAU lắm.', '我的肚子突然很痛: the stomach HURTS a lot.'),
  unwell: V('我感冒了，头有点儿难受: đầu hơi KHÓ CHỊU.', '我感冒了，头有点儿难受: the head feels BAD.'),
  hurt: V('他踢足球的时候不小心受伤了: BỊ THƯƠNG.', '他踢足球的时候不小心受伤了: INJURED.'),
  serious: V('空气污染的问题越来越严重了: NGHIÊM TRỌNG.', '空气污染的问题越来越严重了: more SERIOUS.'),
  unbear: V('夏天太热了，我真受不了: KHÔNG CHỊU NỔI.', '夏天太热了，我真受不了: I CANNOT BEAR it.'),
};
const CALLS_C: Call[] = [
  { need: 'pain', words: ['痛'], short: 'rv_s84_pain', full: 'rv_s84_pain_not', meant: LINE_C.pain },
  { need: 'unwell', words: ['难受'], short: 'rv_s84_unwell', full: 'rv_s84_unwell_not', meant: LINE_C.unwell },
  { need: 'head', words: ['头痛'], short: 'rv_s84_head', full: 'rv_s84_head_not', meant: LINE_C.head },
];
const DAY: Row = {
  unbear: one(0, 'nbunbear', 'Nắng gắt, mặt đỏ, quạt phe phẩy: 我真受不了.', 'A fierce sun, a red face and a fan: 我真受不了.', .9),
  hurt: one(1, 'nbhurt', 'Cầu thủ ngã trên sân, chân đau: 不小心受伤了.', 'A player down on the grass with a sore leg: 不小心受伤了.', .9),
  spare: spare(2),
  serious: one(3, 'nbserious', 'Ống khói nhả khói, mũi tên chỉ lên: 越来越严重.', 'Chimneys smoke and an arrow goes up: 越来越严重.', .9),
};
const DAY_CALLS: Call[] = [
  { need: 'serious', words: ['严重'], short: 'rv_s84_serious', full: 'rv_s84_serious_not', meant: LINE_C.serious },
  { need: 'hurt', words: ['受伤'], short: 'rv_s84_hurt', full: 'rv_s84_hurt_not', meant: LINE_C.hurt },
  { need: 'unbear', words: ['受不了'], short: 'rv_s84_unbear', full: 'rv_s84_unbear_not', meant: LINE_C.unbear },
];

let turnC = 0;
const askC = (): void => { nurse(-3.6, .2, { r: .4, mood: turnC === 0 ? 'wave' : '' }); show((['nbhead', 'nbpain', 'nbhurt'] as const)[turnC] ?? 'nbhurt', 3.6, -.3, .7); };
const doC = acts(() => turnC, ['nbhead', 'nbpain', 'nbhurt'], 'nbtwonose');
const actC = (_: string[], right: boolean): void => { doC(right); if (right) turnC++; };
const ASKS_C: Errand[] = [
  { slots: [['她说', '她唱'], ['现在', '明年'], ['有点儿头痛', '很高兴']], want: ['她说', '现在', '有点儿头痛'], about: ['说', '现在', '头痛'], line: lineOf('rv_s84_ask_head'), does: actC,
    say: V('Chị kia bảo tối qua mất ngủ, giờ hơi đau đầu. Chuyển lời: CÔ ẤY NÓI BÂY GIỜ HƠI ĐAU ĐẦU.', 'A woman slept badly and has a slight headache now. Pass it on: SHE SAYS SHE HAS A SLIGHT HEADACHE NOW.'), said: V('Đúng! Y tá ghi y nguyên. Người tiếp theo.', 'Right! The nurse writes it just so. Next.'),
    gag: got => told(got.join(''), `Cô ấy ${{ 她说: 'nói', 她唱: 'hát' }[got[0]]}: ${{ 现在: 'bây giờ', 明年: 'sang năm' }[got[1]]} ${{ 有点儿头痛: 'hơi đau đầu', 很高兴: 'rất vui' }[got[2]]}.`, `She ${{ 她说: 'says', 她唱: 'sings' }[got[0]]}: ${{ 有点儿头痛: 'a slight headache', 很高兴: 'very happy' }[got[2]]}, ${{ 现在: 'now', 明年: 'next year' }[got[1]]}.`, [
      V('Cô y tá tưởng cả trạm đang mở hội hát. NÓI là 说.', 'The nurse thinks it is a singing party. To SAY is 说.'), V('Phiếu hẹn ghi sang năm mới đau. BÂY GIỜ là 现在.', 'The slip says the headache is due next year. NOW is 现在.'), V('Đau đầu mà ghi là vui thì ai cũng cười theo. ĐAU ĐẦU là 头痛.', 'A headache written down as joy sets everybody smiling. A HEADACHE is 头痛.')], got, ['她说', '现在', '有点儿头痛']) },
  { slots: [['他说', '他写'], ['肚子', '帽子'], ['突然很痛', '有点儿饿']], want: ['他说', '肚子', '突然很痛'], about: ['说', '肚子', '痛'], line: lineOf('rv_s84_ask_pain'), does: actC,
    say: V('Một anh ôm bụng kêu đau đột ngột. Chuyển lời: ANH ẤY NÓI BỤNG ĐỘT NHIÊN ĐAU LẮM.', 'A man holds his stomach: it suddenly hurts a lot. Pass it on: HE SAYS HIS STOMACH SUDDENLY HURTS A LOT.'), said: V('Đúng! Đúng mức đau anh ấy kể. Người cuối.', 'Right! Just as strong as he said it. The last one.'),
    gag: got => told(got.join(''), `Anh ấy ${{ 他说: 'nói', 他写: 'viết' }[got[0]]}: ${{ 肚子: 'bụng', 帽子: 'cái mũ' }[got[1]]} ${{ 突然很痛: 'đột nhiên đau lắm', 有点儿饿: 'hơi đói' }[got[2]]}.`, `He ${{ 他说: 'says', 他写: 'writes' }[got[0]]}: the ${{ 肚子: 'stomach', 帽子: 'hat' }[got[1]]} ${{ 突然很痛: 'suddenly hurts a lot', 有点儿饿: 'is a bit hungry' }[got[2]]}.`, [
      V('Anh ấy đang ôm bụng, lấy đâu tay mà viết. NÓI là 说.', 'Both his hands are on his stomach, so he writes nothing. To SAY is 说.'), V('Y tá đi khám cái mũ rất kỹ. BỤNG là 肚子.', 'The nurse examines the hat with great care. The STOMACH is 肚子.'), V('Bát Giới bưng bánh bao tới cho người đang đau bụng. ĐAU là 痛.', 'Pigsy brings buns to a man with a sore stomach. To HURT is 痛.')], got, ['他说', '肚子', '突然很痛']) },
  { slots: [['他说', '他猜'], ['踢足球时', '看电视时'], ['受伤了', '笑起来了']], want: ['他说', '踢足球时', '受伤了'], about: ['说', '足球', '受伤'], line: lineOf('rv_s84_ask_hurt'), does: actC,
    say: V('Một cậu cầu thủ kể mình bị thương lúc đá bóng. Chuyển lời: ANH ẤY NÓI BỊ THƯƠNG KHI ĐÁ BÓNG.', 'A player says he got hurt during football. Pass it on: HE SAYS HE GOT HURT PLAYING FOOTBALL.'),
    gag: got => told(got.join(''), `Anh ấy ${{ 他说: 'nói', 他猜: 'đoán' }[got[0]]}: ${{ 踢足球时: 'khi đá bóng', 看电视时: 'khi xem ti vi' }[got[1]]} ${{ 受伤了: 'bị thương', 笑起来了: 'bật cười' }[got[2]]}.`, `He ${{ 他说: 'says', 他猜: 'guesses' }[got[0]]} that ${{ 踢足球时: 'playing football', 看电视时: 'watching television' }[got[1]]} he ${{ 受伤了: 'got hurt', 笑起来了: 'burst out laughing' }[got[2]]}.`, [
      V('Chuyện thật của người ta, không phải đố vui. NÓI là 说.', 'It is what happened to him, and no riddle. To SAY is 说.'), V('Cả làng đổ lỗi cho cái ti vi. ĐÁ BÓNG là 踢足球.', 'The whole village blames the television. To PLAY FOOTBALL is 踢足球.'), V('Cậu ấy đau thế mà phiếu ghi là cười. BỊ THƯƠNG là 受伤.', 'He is sore, and the slip says he laughed. To be INJURED is 受伤.')], got, ['他说', '踢足球时', '受伤了']) },
];

type Quote = 'little' | 'much' | 'belly' | 'arm';
const QUOTES: Spot<Quote>[] = [
  { k: 'much', x: -4.2, open: 'nbqqmuch', full: 'nblqmuch', is: V('Bản ghi này: đau đầu dữ dội, ba dấu to.', 'This report: a bad headache, three large stars.') },
  { k: 'arm', x: -1.4, open: 'nbqqarm', full: 'nblqarm', is: V('Bản ghi này: cánh tay bị thương.', 'This report: an injured arm.') },
  { k: 'little', x: 1.4, open: 'nbqqlittle', full: 'nblqlittle', is: V('Bản ghi này: đầu chỉ đau một chút.', 'This report: the head hurts only a little.') },
  { k: 'belly', x: 4.2, open: 'nbqqbelly', full: 'nblqbelly', is: V('Bản ghi này: bụng đau nhiều.', 'This report: the stomach hurts a lot.') },
];
const REPORTS: Told<Quote>[] = [
  { need: 'little', key: 'rv_s84_say_little', words: ['头痛'], meant: V('我现在有点儿头痛: chỉ HƠI đau đầu.', '我现在有点儿头痛: only a SLIGHT headache.'), said: V('Đúng: hơi đau thì ghi là hơi đau. Người tiếp theo.', 'Right: a little is written as a little. Next.') },
  { need: 'belly', key: 'rv_s84_say_belly', words: ['痛'], meant: V('我肚子痛得很: BỤNG đau lắm.', '我肚子痛得很: the STOMACH hurts badly.'), said: V('Đúng: bụng, đau nhiều! Còn hai lời kể.', 'Right: the stomach, and badly! Two to go.') },
  { need: 'much', key: 'rv_s84_say_much', words: ['受不了'], meant: V('我的头很痛，我真受不了: đau đầu KHÔNG CHỊU NỔI.', '我的头很痛，我真受不了: a headache I CANNOT BEAR.'), said: V('Đúng: đau đến không chịu nổi! Lời cuối.', 'Right: more than can be borne! The last one.') },
  { need: 'arm', key: 'rv_s84_say_hurt', words: ['受伤'], meant: V('我的右胳膊受伤了: CÁNH TAY phải bị thương.', '我的右胳膊受伤了: the right ARM is injured.'), said: V('', '') },
];

/** The nurse's sheet with holes: what each one said, in the word they used. */
const WORDS_SAID: Scene[] = [
  { strip: 'nbseqbelly', start: '我的肚子突然很□。', want: '痛', signs: ['皮肤', '痛', '体检'], line: 'rv_s84_pain', words: ['痛'], about: V('Người ấy ôm bụng, nhăn mặt.', 'Somebody holds their stomach and winces.'), said: V('Đúng: bụng đau, 很痛. Dòng tiếp theo.', 'Right: the stomach hurts, 很痛. Next line.'),
    oops: { 皮肤: ['nbskin', V('皮肤 là làn da, một đồ vật. Bụng không thể “rất làn da” được: 很痛!', '皮肤 is the skin, a thing. A stomach cannot be “very skin”: 很痛!')], 体检: ['nbcheck', V('体检 là đi khám. Người ấy chưa khám, họ đang đau: 痛!', '体检 is a checkup. They have had none yet, they are in pain: 痛!')] } },
  { strip: 'nbseqsmog', start: '空气污染的问题越来越□了。', want: '严重', signs: ['受伤', '体温', '严重'], line: 'rv_s84_serious', words: ['严重'], about: V('Khói mỗi ngày một dày.', 'The smoke gets thicker every day.'), said: V('Đúng: vấn đề thì 严重, nghiêm trọng. Còn hai dòng.', 'Right: a problem grows 严重, serious. Two lines left.'),
    oops: { 受伤: ['nbhurt', V('受伤 là người bị thương. Một “vấn đề” không chảy máu: 严重!', '受伤 is for somebody who is hurt. A “problem” does not bleed: 严重!')], 体温: ['nbtemp', V('体温 là thân nhiệt của một người. Khói đâu có cặp nhiệt độ: 严重!', '体温 is a person’s temperature. Smoke has none: 严重!')] } },
  { strip: 'nbseqsummer', start: '夏天太热了，我真□。', want: '受不了', signs: ['受不了', '受伤', '体检'], line: 'rv_s84_unbear', words: ['受不了'], about: V('Nắng chói chang, mồ hôi nhỏ giọt.', 'The sun glares and the sweat drips.'), said: V('Đúng: nóng quá thì 受不了. Dòng cuối.', 'Right: too much heat, 受不了. The last line.'),
    oops: { 受伤: ['nbhurt', V('Nóng làm người ta khổ, nhưng đâu phải bị thương: 受不了!', 'The heat is hard to bear, but it is no injury: 受不了!')], 体检: ['nbcheck', V('Trời nóng không phải lịch khám sức khỏe: 受不了!', 'A hot day is no checkup: 受不了!')] } },
  { strip: 'nbseqfoot', start: '他踢足球的时候不小心□了。', want: '受伤', signs: ['严重', '受伤', '受不了'], line: 'rv_s84_hurt', words: ['受伤'], about: V('Cậu cầu thủ ngồi trên cỏ, chân đau.', 'A player sits on the grass with a sore leg.'), said: V('', ''),
    oops: { 严重: ['nbserious', V('“Không cẩn thận nghiêm trọng” nghe không thành câu. Cậu ấy BỊ THƯƠNG: 受伤!', '“Carelessly serious” is no sentence. He got INJURED: 受伤!')], 受不了: ['nbunbear', V('“Không cẩn thận không chịu nổi” không ai nói thế. Cậu ấy bị thương: 受伤!', '“Carelessly unbearable” is not said. He got hurt: 受伤!')] } },
];

const THREE: Record<string, Step> = {
  rv_s84c_intro: clinic(halves(tell({
    who: 'villager', name: () => NURSE, line: () => 'rv_s84_own', next: 'rv_s84c_teach1', watch: ROOM,
    enter: () => { fresh(); show('nbriverside', -2.6, -3, .95); nurse(.2, -2.6, { r: -.2, mood: 'wave' }); show('nbpuppet', 2.4, -2.8, .7); place(4.9, .7); },
    text: () => V('Giờ tới lượt chuyển lời người bệnh. Đừng thêm, đừng bớt: “một chút” không phải “rất”.', 'Now pass on what patients say. Add nothing and drop nothing: “a little” is not “very”.'),
  }))),
  rv_s84c_teach1: clinic(teach({
    who: 'sandy', next: 'rv_s84c_signs',
    list: [
      { ch: '头', word: '头痛', say: V('头: cái đầu. 头 + 痛 đau: ĐAU ĐẦU!', '头 is a head. 头 + 痛, pain: a HEADACHE!'), does: alone('nbhead') },
      { ch: '痛', word: '痛', only: PARTS.痛, say: V('疒 cái giường bệnh có sẵn. Viết 甬 bên trong: 痛, ĐAU!', '疒, the sickness frame, is there. Write 甬 inside: 痛, PAIN!'), does: alone('nbpain') },
      { ch: '难', word: '难受', only: PARTS.难, say: V('又 có sẵn. Viết 隹 bên phải: 难, khó. 难 + 受 chịu: KHÓ CHỊU!', '又 is there. Write 隹 on the right: 难, hard. 难 + 受, to bear: to feel BAD!'), does: alone('nbunwell') },
    ],
    after: V('痛 là đau, 难受 là khó chịu: hai mức khác nhau.', '痛 is pain, and 难受 is feeling bad: not the same.'),
  })),
  rv_s84c_signs: clinic(impostor({
    who: 'sandy', words: ['头痛', '痛', '难受', '工资', '粗心', '重点'], next: 'rv_s84c_hear1',
    say: V('Ai đó ghi nhầm vào các phiếu, mỗi lượt một phiếu sai. Cái nào?', 'Somebody has marked the slips wrongly, one each time. Which one?'),
    after: V('Phiếu đúng rồi. Giờ nghe từng người kể!', 'The slips are right. Now listen to each of them!'),
    rounds: [
      { said: V('Đúng! Ôm đầu là 头痛. Thêm lượt nữa.', 'Right! Holding the head is 头痛. Once more.'), stands: [
        { hz: '痛', under: thing('nbpain', .9), no: V('Ôm bụng nhăn mặt: 痛 đúng rồi.', 'Wincing over the stomach: 痛 is right.'), words: ['痛'] },
        { hz: '粗心', under: thing('nbhead', .9), lies: true, truth: '头痛', words: ['粗心', '头痛'] },
        { hz: '难受', under: thing('nbunwell', .9), no: V('Cảm lạnh, khó chịu: 难受 đúng rồi.', 'A cold, and feeling bad: 难受 is right.'), words: ['难受'] },
      ] },
      { said: V('Đúng! Ôm bụng là 痛. Lượt cuối.', 'Right! The sore stomach is 痛. Last one.'), stands: [
        { hz: '重点', under: thing('nbpain', .9), lies: true, truth: '痛', words: ['重点', '痛'] },
        { hz: '头痛', under: thing('nbhead', .9), no: V('Ôm đầu: 头痛 đúng rồi.', 'Holding the head: 头痛 is right.'), words: ['头痛'] },
        { hz: '难受', under: thing('nbunwell', .9), no: V('Mũi đỏ, khăn quàng: 难受 đúng rồi.', 'A red nose and a scarf: 难受 is right.'), words: ['难受'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '头痛', under: thing('nbhead', .9), no: V('Đau đầu: 头痛 đúng rồi.', 'A headache: 头痛 is right.'), words: ['头痛'] },
        { hz: '痛', under: thing('nbpain', .9), no: V('Đau bụng: 痛 đúng rồi.', 'A sore stomach: 痛 is right.'), words: ['痛'] },
        { hz: '工资', under: thing('nbunwell', .9), lies: true, truth: '难受', words: ['工资', '难受'] },
      ] },
    ],
  })),
  rv_s84c_hear1: clinic(heard(PUPPET, hearFour({
    row: FOUR_C, calls: CALLS_C, next: 'rv_s84c_ink1', name: () => PUPPET, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Con rối nhập vai từng người bệnh. Nghe rồi tới đúng hình!', 'The puppet speaks for one patient after another. Listen, and go to the right picture!'),
    after: V('Đầu, bụng, người khó chịu: không lẫn chỗ nào!', 'Head, stomach, feeling bad: none mixed up!'),
  }))),
  rv_s84c_ink1: clinic(mend({
    who: 'tripitaka', words: ['头痛', '痛', '难受'], trace: true, hide: true, next: 'rv_s84c_teach2',
    get only() { return { 痛: PARTS.痛, 难: PARTS.难 }; },
    holes: [
      { hz: '头痛', at: 0, caption: V('đau đầu', 'a headache'), line: '头痛' },
      { hz: '痛', at: 0, caption: V('đau', 'pain'), line: '痛' },
      { hz: '难受', at: 0, caption: V('khó chịu', 'to feel bad'), line: '难受' },
    ],
    say: i => [V('Phiếu chuyển lời còn ô trống! “ĐAU ĐẦU”: chữ đầu, 头.', 'The report slip has gaps! “A HEADACHE”: the first character, 头.'), V('“ĐAU”: 痛.', '“PAIN”: 痛.'), V('“KHÓ CHỊU”: chữ đầu, 难.', '“TO FEEL BAD”: the first character, 难.')][i],
    after: V('Phiếu đủ chữ. Còn mấy chuyện ngoài sân.', 'The slip is complete. Some news from outdoors is left.'),
  })),
  rv_s84c_teach2: clinic(teach({
    who: 'tripitaka', next: 'rv_s84c_read',
    list: [
      { ch: '伤', word: '受伤', only: PARTS.伤, say: V('亻 người có sẵn. Viết phần bên phải: 伤, vết thương. 受 nhận + 伤: BỊ THƯƠNG!', '亻, a person, is there. Write the right side: 伤, a wound. 受, to receive, + 伤: INJURED!'), does: alone('nbhurt') },
      { ch: '严', word: '严重', say: V('严: chặt chẽ, gắt. 严 + 重 nặng: NGHIÊM TRỌNG!', '严 is strict. 严 + 重, heavy: SERIOUS!'), does: alone('nbserious') },
      { ch: '受', word: '受不了', say: V('受: nhận, chịu. 受 + 不了 không nổi: KHÔNG CHỊU NỔI!', '受 is to receive, to bear. 受 + 不了, cannot: CANNOT BEAR it!'), does: alone('nbunbear') },
    ],
    after: V('受伤 rồi, chuyện 严重 lắm, đau 受不了: phải ghi đúng từng mức.', '受伤, 严重, 受不了: each strength is written as it was said.'),
  })),
  rv_s84c_read: clinic(readTo({
    who: 'sandy', name: V('Thư của làng ven sông', 'Letters from the riverside'), label: GO, button: HERE, words: ['受伤', '严重', '受不了'], row: DAY, next: 'rv_s84c_hear2',
    say: V('Ba lá thư ngắn từ ven sông. Đọc từng lá: nó nói về hình nào?', 'Three short letters from the riverside. Read each one: which picture is it about?'),
    after: V('Thư nào hình nấy!', 'Every letter has its picture!'),
    notices: [
      { line: 'rv_s84_hurt', words: ['受伤'], need: 'hurt', meant: LINE_C.hurt, said: V('Đúng: cậu cầu thủ ngã! Lá tiếp theo.', 'Right: the player is down! Next letter.') },
      { line: 'rv_s84_serious', words: ['严重'], need: 'serious', meant: LINE_C.serious, said: V('Đúng: khói ngày một dày! Còn một lá.', 'Right: more smoke every day! One left.') },
      { line: 'rv_s84_unbear', words: ['受不了'], need: 'unbear', meant: LINE_C.unbear, said: V('', '') },
    ],
  })),
  rv_s84c_hear2: clinic(heard(NURSE, hearFour({
    row: DAY, calls: DAY_CALLS, next: 'rv_s84c_say', name: () => NURSE, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Cô y tá đọc lại thư. Nghe rồi tới đúng hình!', 'The nurse reads the letters back. Listen, and go to the right picture!'),
    after: V('Nghe qua là rõ chuyện!', 'You caught every piece of news!'),
  }))),
  rv_s84c_say: clinic(counted(() => { turnC = 0; }, errands(beside(askC), {
    who: 'wukong', words: ['说', '现在', '头痛', '肚子', '痛', '足球', '受伤'], whole: true, next: 'rv_s84c_ink2',
    after: V('Ba lời kể, chuyển đúng cả ba.', 'Three reports, all passed on as they were.'), rounds: ASKS_C,
  }))),
  rv_s84c_ink2: clinic(mend({
    who: 'tripitaka', words: ['受伤', '严重', '受不了', '难受'], hide: true, next: 'rv_s84c_quote',
    get only() { return { 伤: PARTS.伤 }; },
    holes: [
      { hz: '受伤', at: 1, caption: V('bị thương', 'injured'), line: '受伤' },
      { hz: '严重', at: 0, caption: V('nghiêm trọng', 'serious'), line: '严重' },
      { hz: '受不了', at: 0, caption: V('không chịu nổi', 'cannot bear'), line: '受不了' },
      { hz: '难受', at: 1, caption: V('khó chịu', 'to feel bad'), line: '难受' },
    ],
    say: i => [V('Viết báo cáo từ trí nhớ! “BỊ THƯƠNG”: chữ cuối, 伤.', 'Write the report from memory! “INJURED”: the last character, 伤.'), V('“NGHIÊM TRỌNG”: chữ đầu, 严.', '“SERIOUS”: the first character, 严.'), V('“KHÔNG CHỊU NỔI”: chữ đầu, 受.', '“CANNOT BEAR”: the first character, 受.'), V('“KHÓ CHỊU”: chữ cuối, 受.', '“TO FEEL BAD”: the last character, 受.')][i],
    after: V('Báo cáo viết xong. Giờ ghép đúng lời từng người!', 'The report is written. Now match each person’s own words!'),
  })),
  rv_s84c_quote: clinic(heard(PUPPET, filling(QUOTES, REPORTS, {
    label: V('Nghe rồi chọn đúng bản ghi', 'Listen and choose the matching report'), words: ['头痛', '痛', '受不了', '受伤'], next: 'rv_s84c_tone', button: V('Ghi bản này', 'File this one'), slip: 'gbbow',
    say: V('Bốn bản ghi còn chờ. Nghe người bệnh, chọn bản khớp cả chỗ đau lẫn mức đau!', 'Four reports are waiting. Listen to the patient, and choose the one with the right place and strength!'),
    oops: V('Bản ghi không khớp lời kể: y tá cho nghe lại nhé.', 'The report does not match what was said, so the nurse plays it again.'), after: V('Bốn bản ghi đúng lời người kể!', 'All four reports say what was said!'),
  }))),
  rv_s84c_tone: clinic(finishing(WORDS_SAID, {
    who: 'sandy', name: () => V('Tờ ghi bị thủng', 'The sheet with holes'), label: V('Chữ nào còn thiếu?', 'Which word is missing?'), words: ['痛', '严重', '受不了', '受伤'], next: 'rv_s84c_pig', ask: V('Chọn chữ còn thiếu!', 'Choose the missing word!'), size: .95, from: .45,
    after: V('Lời ai cũng còn nguyên chữ họ dùng!', 'Everybody keeps the words they used!'),
  })),
  rv_s84c_pig: clinic(readable(lies({
    words: ['严重', '受伤', '头痛', '痛'], next: 'rv_s84c_film',
    say: V('Bát Giới chuyển lời lần cuối. Khớp thì tới 对, không khớp thì tới 不对!', 'Pigsy passes on the last reports. If one fits its picture, walk to 对. If not, to 不对!'),
    after: V('Bát Giới kêu đau bụng, rồi nói thật là đói. Cô y tá ghi đúng chữ “đói”.', 'Pigsy says his stomach hurts, then owns up to being hungry. The nurse writes “hungry”.'),
    rounds: [
      { line: lineOf('rv_s84_serious'), honest: false, words: ['严重'], no: V('Đây là trời nắng nóng, đâu phải khói bụi!', 'That is a hot sun, and not smoke and dust!'), scene: () => show('nbunbear', 1.4, .1, .95) },
      { line: lineOf('rv_s84_hurt'), honest: false, words: ['受伤'], no: V('Đây là người cảm quàng khăn, không phải cầu thủ bị thương!', 'That is somebody with a cold in a scarf, and no injured player!'), scene: () => show('nbunwell', 1.4, .1, .95) },
      { line: lineOf('rv_s84_head'), honest: true, words: ['头痛'], no: V('Ôm đầu lúc trăng còn: 有点儿头痛 nói đúng!', 'Holding the head with the moon still up: 有点儿头痛 is true!'), scene: () => show('nbhead', 1.4, .1, .95) },
      { line: lineOf('rv_s84_pain'), honest: true, words: ['痛'], no: V('Hai tay ôm bụng: 肚子突然很痛 nói đúng!', 'Both hands on the stomach: 肚子突然很痛 is true!'), scene: () => show('nbpain', 1.4, .1, .95) },
    ],
  }))),
  rv_s84c_film: at('gym')(halves(tell({
    who: 'villager', name: () => RADIO, line: () => 'rv_s84_hall', next: 'rv_s84c_end', watch: ROOM,
    enter: () => { fresh(); hour(.6); show('nbradio', -1.4, -2.6, 1.2); nurse(.8, -2.6, { r: -.3 }); show('nbpuppet', 2.6, -2.8, .7); place(5.1, .8); },
    text: () => V('Mọi tin bị thất lạc đều phát đi từ nhà thi đấu. Chiếc đài cũ vẫn chạy.', 'All the missing notices came from the exercise hall. The old radio relay still works.'),
  }))),
  rv_s84c_end: at('gym')({
    who: 'wukong', read: true, apart: true, next: 'rv_s85a_intro', watch: () => ROOM, card: () => wonCard(WEATHER_C, g),
    buttons: () => [{ text: V('Chơi lại chặng này', 'Play this stage again'), key: 'N', press: () => to('rv_s84a_intro') }],
    enter: () => { hour(.6); show('nbradio', -1.4, -2.6, 1.2); nurse(.8, -2.6, { r: .1, mood: 'cheer' }); show('nbpuppet', 2.6, -2.8, .7); place(5, .7); tomorrow(...WEATHER_C); sfx.win(); later(.6, () => say(lineOf('rv_s84_reported'))); },
    say: V('病人的话，都说对了: lời ai cũng đúng. Chiếc đài cũ còn nối với đâu? Chơi lại chặng này, hay nghỉ ở đây?', '病人的话，都说对了: every report is right. What else is the old relay wired to? Play this stage again, or rest here?'),
  }),
};

for (const [steps, from] of [[ONE, 'rv_s84a_intro'], [TWO, 'rv_s84b_intro'], [THREE, 'rv_s84c_intro']] as const) onMeadow(steps, from, V('Bảng thời tiết của y tá', 'The nurse’s weather board'));
