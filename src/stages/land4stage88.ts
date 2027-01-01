// The red announcement (design/stage-88-plan.md): Stage 88, the thirty-fifth of Land 4 (HSK 4).
// Chapter 88A reads the warning signs of a tabletop drill, chapter 88B sends a paper crowd to a safe meeting point, and chapter 88C restores the words that a notice lost.
// The player stays outside the model, nothing ever rewards a step towards smoke, and the lanterns stay off to the end.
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
import { later, onMeadow, place, put, tell, tomorrow } from './picnic';
import { halves } from './school';
import { ROOM, shine, thing } from './shop';
import { FOUR, hearFour, type Call, type Row } from './stop';

/** The new words of the three chapters (20 HSK 4 entries). */
export const RED_A = ['火', '着火', '烟', '吸', '危险', '禁止', '允许'];
export const RED_B = ['警察', '停止', '及时', '冷静', '敢', '勇敢', '敲'];
export const RED_C = ['千万', '提醒', '否则', '不得不', '不便', '保证'];

type Both = ReturnType<typeof V>;
const WARDEN = V('Bác bảo vệ', 'The warden'), RADIO = V('Đài Làng Tiếng Vọng', 'Echo Village Radio');

/** On the lantern square, in the evening. */
const square = at('fair');
/** Somebody else than the one who stands there is heard. */
const heard = (who: Both, s: Step): Step => Object.assign(s, { name: () => who });
type Put = (x: number, z: number, more?: Partial<Guest>) => void;
const warden: Put = (x, z, more = {}) => put('officer', x, z, more), pig: Put = (x, z, more = {}) => put('pigsy', x, z, more);
/** Shows one thing alone while a character is taught. */
const alone = (what: Thing, size = 1.05) => (): void => { clearCloth(); show(what, 0, -2, size); shine(); };
/** What a chapter's orders do: the warden is glad when it is right, and the drill is halted when it is not. */
const acts = (turn: () => number, good: readonly Thing[], bad: Thing) => (right: boolean): void => {
  clearCloth(); if (right) warden(-1.6, .3, { r: .4, mood: 'cheer' }); else pig(-1.5, .3, { r: .3, mood: 'sad' });
  show(right ? good[turn()] : bad, 1.2, 0, .9); poof(right);
};
/** A jar with a question mark stands among the things to listen for: nobody speaks of it. */
const spare = (i: number): Row[string] => one(i, 'bmspare', 'Cái lọ có dấu hỏi. Không ai nhắc tới nó.', 'A jar with a question mark. Nobody spoke of it.', .9);
const FIND = V('Nghe rồi tìm đúng hình', 'Listen and find the picture'), THIS = V('Hình này', 'This one'), MORE = V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.');
const GO = V('Đọc rồi tới đúng hình', 'Read and go there'), HERE = V('Đặt ở đây', 'Put it here'), HOLE = V('Chữ nào còn thiếu?', 'Which word is missing?'), CHOOSE = V('Chọn chữ còn thiếu!', 'Choose the missing word!');
const GOLD = [0xffc23a, 0xfff1cf, 0xff8a2a];

/** A step that asks for no word, so it counts for none: three boards, and only one is true. */
const chosen = (o: Pick<Step, 'label' | 'next' | 'say' | 'after'> & { line: string; then: string; button: Both; boards: readonly { k: string; what: Thing; no?: Both }[] }): Step => ({
  who: 'villager', name: () => WARDEN, label: o.label, next: o.next, apart: true, watch: () => FOUR, say: o.say, after: o.after,
  get line() { return lineOf(o.line); },
  enter: () => { clearCloth(); clearProps(); o.boards.forEach((b, i) => show(b.what, (i - 1) * 2.8, -.7, .92)); place(2.8, 4.8); },
  go: (): Target[] => o.boards.map(({ k, what, no }, i): Target => ({ x: (i - 1) * 2.8, z: 1.1, reach: 1.3, y: 3.4, id: k, button: o.button, ...no ? { no }
    : { act: () => { clearCloth(); show(what, 0, -1.9, 1.1); warden(-3.4, -1.3, { r: .4, mood: 'cheer' }); burst(0, 2, -1.2, 34, GOLD); solved(lineOf(o.then)); } } })),
});

// ---- Chapter 88A: Read the warning -------------------------------------------------------------------------------------------------------------
const FOUR_A: Row = {
  smoke: one(0, 'rzsmoke', 'Ghế công viên, điếu thuốc bị gạch chéo: 公共场所禁止抽烟.', 'A park bench and a cigarette crossed out: 公共场所禁止抽烟.', .9),
  burn: one(1, 'rzburn', 'Căn bếp bốc lửa, có người kêu: 厨房着火了.', 'A kitchen in flames and somebody shouting: 厨房着火了.', .9),
  breathe: one(2, 'rzbreathe', 'Đứng giữa cây xanh, hít sâu: 吸了一口新鲜空气.', 'Among trees, with a deep breath: 吸了一口新鲜空气.', .9),
  stove: one(3, 'rzstove', 'Bếp lửa nhỏ dưới cái chảo: 火不要开得太大.', 'Small flames under a pan: 火不要开得太大.', .9),
};
const LINE_A = {
  stove: V('做饭的时候火不要开得太大: đừng để LỬA to.', '做饭的时候火不要开得太大: keep the FIRE low.'),
  burn: V('厨房突然着火了: nhà bếp BỐC CHÁY.', '厨房突然着火了: the kitchen CAUGHT FIRE.'),
  smoke: V('公共场所禁止抽烟: cấm hút THUỐC nơi công cộng.', '公共场所禁止抽烟: no SMOKING in public places.'),
  breathe: V('他深深吸了一口新鲜空气: HÍT một hơi thật sâu.', '他深深吸了一口新鲜空气: he BREATHED IN deeply.'),
  swim: V('一个人在河边游泳很危险: rất NGUY HIỂM.', '一个人在河边游泳很危险: very DANGEROUS.'),
  metro: V('地铁站里禁止吸烟: ga tàu điện ngầm CẤM hút thuốc.', '地铁站里禁止吸烟: smoking is FORBIDDEN in the metro.'),
  allow: V('这里不允许抽烟: ở đây KHÔNG CHO PHÉP hút thuốc.', '这里不允许抽烟: smoking is NOT ALLOWED here.'),
};
const CALLS_A: Call[] = [
  { need: 'burn', words: ['着火'], short: 'rv_s88_burn', full: 'rv_s88_burn_not', meant: LINE_A.burn },
  { need: 'breathe', words: ['吸'], short: 'rv_s88_breathe', full: 'rv_s88_breathe_not', meant: LINE_A.breathe },
  { need: 'stove', words: ['火'], short: 'rv_s88_stove', full: 'rv_s88_stove_not', meant: LINE_A.stove },
  { need: 'smoke', words: ['烟'], short: 'rv_s88_smoke', full: 'rv_s88_smoke_not', meant: LINE_A.smoke },
];
const RULES: Row = {
  allow: one(0, 'rzallow', 'Bác bảo vệ giơ tay với người cầm điếu thuốc: 不允许抽烟.', 'A guard holds up a hand to somebody with a cigarette: 不允许抽烟.', .9),
  swim: one(1, 'rzswim', 'Một người bơi giữa sông, có biển cảnh báo: 很危险.', 'One swimmer in a river, with a warning sign: 很危险.', .9),
  spare: spare(2),
  metro: one(3, 'rzmetro', 'Đoàn tàu điện ngầm và điếu thuốc gạch chéo: 地铁站里禁止吸烟.', 'A metro train and a cigarette crossed out: 地铁站里禁止吸烟.', .9),
};
const RULE_CALLS: Call[] = [
  { need: 'metro', words: ['禁止'], short: 'rv_s88_metro', full: 'rv_s88_metro_not', meant: LINE_A.metro },
  { need: 'swim', words: ['危险'], short: 'rv_s88_swim', full: 'rv_s88_swim_not', meant: LINE_A.swim },
  { need: 'allow', words: ['允许'], short: 'rv_s88_allow', full: 'rv_s88_allow_not', meant: LINE_A.allow },
];

let turnA = 0;
const askA = (): void => { warden(-3.6, .2, { r: .4, mood: turnA === 0 ? 'wave' : '' }); show('rzmixed', 3.6, -.3, .7); };
const doA = acts(() => turnA, ['rzlrschool', 'rzlssmoke', 'rzlamps'], 'rzhalt');
const actA = (_: string[], right: boolean): void => { doA(right); if (right) turnA++; };
const ASKS_A: Errand[] = [
  { slots: [['请离开', '请买'], ['着火的', '便宜的'], ['房子', '帽子']], want: ['请离开', '着火的', '房子'], about: ['离开', '着火', '房子'], line: lineOf('rv_s88_ask_leave'), does: actA,
    say: V('Trên bàn tập, ngôi nhà giấy “cháy”. Nói: XIN RỜI KHỎI NGÔI NHÀ ĐANG CHÁY.', 'On the drill table a paper house is “on fire”. Say: PLEASE LEAVE THE BURNING HOUSE.'), said: V('Đúng! Người giấy ra hết rồi. Tới tấm biển.', 'Right! Every paper person is out. Now the sign.'),
    gag: got => told(got.join(''), `Xin ${{ 请离开: 'rời khỏi', 请买: 'mua' }[got[0]]} ${{ 房子: 'ngôi nhà', 帽子: 'cái mũ' }[got[2]]} ${{ 着火的: 'đang cháy', 便宜的: 'rẻ tiền' }[got[1]]}.`, `Please ${{ 请离开: 'leave', 请买: 'buy' }[got[0]]} the ${{ 着火的: 'burning', 便宜的: 'cheap' }[got[1]]} ${{ 房子: 'house', 帽子: 'hat' }[got[2]]}.`, [
      V('Bát Giới rút ví ra trả giá, bác bảo vệ dừng ngay cuộc tập. RỜI KHỎI là 离开.', 'Pigsy takes out his purse, and the warden halts the drill. To LEAVE is 离开.'), V('Người giấy bỏ đi vì chê nhà rẻ, chẳng ai biết có cháy. ĐANG CHÁY là 着火的.', 'The paper people leave because it is cheap, and nobody hears of a fire. BURNING is 着火的.'), V('Ai cũng bỏ mũ xuống rồi đứng yên. NGÔI NHÀ là 房子.', 'Everybody takes off a hat and stands still. A HOUSE is 房子.')], got, ['请离开', '着火的', '房子']) },
  { slots: [['这里', '月亮上'], ['禁止', '喜欢'], ['吸烟', '唱歌']], want: ['这里', '禁止', '吸烟'], about: ['这里', '禁止', '吸'], line: lineOf('rv_s88_ask_no'), does: actA,
    say: V('Lồng đèn làm bằng giấy. Nói: Ở ĐÂY CẤM HÚT THUỐC.', 'The lanterns are made of paper. Say: SMOKING IS FORBIDDEN HERE.'), said: V('Đúng! Biển treo lên rồi. Còn bọn trẻ.', 'Right! The sign is up. Now the children.'),
    gag: got => told(got.join(''), `${{ 这里: 'Ở đây', 月亮上: 'Trên mặt trăng' }[got[0]]} ${{ 禁止: 'cấm', 喜欢: 'thích' }[got[1]]} ${{ 吸烟: 'hút thuốc', 唱歌: 'hát' }[got[2]]}.`, `${{ 这里: 'Here', 月亮上: 'On the moon' }[got[0]]} they ${{ 禁止: 'forbid', 喜欢: 'like' }[got[1]]} ${{ 吸烟: 'smoking', 唱歌: 'singing' }[got[2]]}.`, [
      V('Thỏ Ngọc trên cung trăng ngơ ngác nhìn tấm biển. Ở ĐÂY là 这里.', 'The rabbit on the moon stares at the sign. HERE is 这里.'), V('Bác bảo vệ tái mặt, giơ biển 停 ngay. CẤM là 禁止.', 'The warden turns pale and holds up 停. To FORBID is 禁止.'), V('Đội hát lễ hội lặng lẽ cất micro. HÚT THUỐC là 吸烟.', 'The festival choir quietly packs up. SMOKING is 吸烟.')], got, ['这里', '禁止', '吸烟']) },
  { slots: [['不允许', '很喜欢'], ['孩子', '小老虎'], ['玩火', '玩球']], want: ['不允许', '孩子', '玩火'], about: ['允许', '孩子', '火'], line: lineOf('rv_s88_ask_play'), does: actA,
    say: V('Có bé nhặt được hộp diêm. Nói: KHÔNG CHO PHÉP TRẺ CON NGHỊCH LỬA.', 'A child has found a box of matches. Say: CHILDREN ARE NOT ALLOWED TO PLAY WITH FIRE.'),
    gag: got => told(got.join(''), `${{ 不允许: 'Không cho phép', 很喜欢: 'Rất thích' }[got[0]]} ${{ 孩子: 'trẻ con', 小老虎: 'hổ con' }[got[1]]} ${{ 玩火: 'nghịch lửa', 玩球: 'chơi bóng' }[got[2]]}.`, `${{ 不允许: 'It is not allowed for', 很喜欢: 'We love it when' }[got[0]]} ${{ 孩子: 'children', 小老虎: 'tiger cubs' }[got[1]]} ${{ 玩火: 'to play with fire', 玩球: 'to play ball' }[got[2]]}.`, [
      V('Bác bảo vệ thổi còi dừng cuộc tập. KHÔNG CHO PHÉP là 不允许.', 'The warden whistles and halts the drill. NOT ALLOWED is 不允许.'), V('Hổ con ngoan ngoãn đặt hộp diêm xuống, còn đứa bé thì chưa. TRẺ CON là 孩子.', 'A tiger cub puts the matches down, and the child does not. CHILDREN is 孩子.'), V('Cả đám trẻ ôm bóng đi về, mặt buồn thiu. NGHỊCH LỬA là 玩火.', 'The children carry their ball home, very sad. To PLAY WITH FIRE is 玩火.')], got, ['不允许', '孩子', '玩火']) },
];

type Sign = 'fire' | 'smoke' | 'deep' | 'photo';
const SIGNS: Spot<Sign>[] = [
  { k: 'deep', x: -4.2, open: 'rzqsdeep', full: 'rzlsdeep', is: V('Biển này: dấu chấm than trên mặt nước.', 'This sign: a warning over water.') },
  { k: 'photo', x: -1.4, open: 'rzqsphoto', full: 'rzlsphoto', is: V('Biển này: máy ảnh và dấu tích.', 'This sign: a camera and a tick.') },
  { k: 'fire', x: 1.4, open: 'rzqsfire', full: 'rzlsfire', is: V('Biển này: ngôi nhà có lửa.', 'This sign: a house with flames.') },
  { k: 'smoke', x: 4.2, open: 'rzqssmoke', full: 'rzlssmoke', is: V('Biển này: điếu thuốc bị gạch chéo.', 'This sign: a cigarette crossed out.') },
];
const DRILL: Told<Sign>[] = [
  { need: 'smoke', key: 'rv_s88_to_smoke', words: ['禁止'], meant: V('商店里禁止吸烟: cửa hàng CẤM hút thuốc.', '商店里禁止吸烟: smoking is FORBIDDEN in the shop.'), said: V('Đúng: biển cấm thuốc! Lời dặn tiếp theo.', 'Right: the no-smoking sign! Next instruction.') },
  { need: 'deep', key: 'rv_s88_to_deep', words: ['危险'], meant: V('河水很深，非常危险: sông sâu, rất NGUY HIỂM.', '河水很深，非常危险: the river is deep and DANGEROUS.'), said: V('Đúng: nước sâu! Còn hai lời dặn.', 'Right: deep water! Two to go.') },
  { need: 'fire', key: 'rv_s88_to_fire', words: ['着火'], meant: V('那个房子着火了，请离开: nhà CHÁY, hãy rời đi.', '那个房子着火了，请离开: the house is ON FIRE, so leave.'), said: V('Đúng: biển báo cháy, và mọi người rời đi! Lời cuối.', 'Right: the fire sign, and everybody leaves! The last one.') },
  { need: 'photo', key: 'rv_s88_to_photo', words: ['允许'], meant: V('这里允许拍照: ở đây ĐƯỢC PHÉP chụp ảnh.', '这里允许拍照: photos are ALLOWED here.'), said: V('', '') },
];

const ONE: Record<string, Step> = {
  rv_s88a_intro: square(halves(tell({
    who: 'villager', name: () => WARDEN, line: () => 'rv_s88_calm', next: 'rv_s88a_teach1', watch: ROOM,
    enter: () => { fresh(); show('rztag', -2.6, -3, .95); warden(.2, -2.6, { r: -.2, mood: 'wave' }); show('rzmixed', 2.6, -3, .95); place(4.9, .7); },
    text: () => V('Một cái nhãn gọi dàn lồng đèn là “cháy”. Bác bảo vệ cho dừng buổi diễn để hỏi cho rõ.', 'A tag calls the lantern display a fire. The warden pauses the show until the message is clear.'),
  }))),
  rv_s88a_teach1: square(teach({
    who: 'sandy', next: 'rv_s88a_signs',
    list: [
      { ch: '火', word: '火', say: V('火: ngọn lửa, hai bên có tia lửa bắn ra. LỬA!', '火 is a flame with a spark on each side. FIRE!'), does: alone('rzstove') },
      { ch: '着', word: '着火', only: PARTS.着, say: V('Phần trên có sẵn. Viết 目 bên dưới: 着, đọc zháo. 着火: BỐC CHÁY!', 'The top is there. Write 目 under it: 着, said zháo. 着火: to CATCH FIRE!'), does: alone('rzburn') },
      { ch: '烟', word: '烟', only: PARTS.烟, say: V('火 có sẵn. Viết 因 bên phải: 烟, KHÓI, và cả THUỐC LÁ!', '火 is there. Write 因 on the right: 烟, SMOKE, and CIGARETTES too!'), does: alone('rzsmoke') },
      { ch: '吸', word: '吸', only: PARTS.吸, say: V('口 cái miệng có sẵn. Viết 及 bên phải: 吸, HÍT vào!', '口, a mouth, is there. Write 及 on the right: 吸, to BREATHE IN!'), does: alone('rzbreathe') },
    ],
    after: V('Có 火 thì có 烟. Mà 着火 thì phải rời đi ngay.', 'Where there is 火 there is 烟. And when something has 着火, you leave.'),
  })),
  rv_s88a_signs: square(impostor({
    who: 'sandy', words: ['火', '着火', '烟', '吸', '工资', '粗心', '加班'], next: 'rv_s88a_hear1',
    say: V('Các nhãn trên bảng tập bị dán lẫn, mỗi lượt có một nhãn sai. Cái nào?', 'The labels on the rehearsal board are muddled, and each time one is wrong. Which one?'),
    after: V('Nhãn đúng hết rồi. Giờ nghe bác bảo vệ!', 'The labels are right. Now listen to the warden!'),
    rounds: [
      { said: V('Đúng! Căn bếp bốc lửa là 着火. Thêm lượt nữa.', 'Right! The kitchen in flames is 着火. Once more.'), stands: [
        { hz: '烟', under: thing('rzsmoke', .9), no: V('Điếu thuốc bị gạch chéo: 烟 đúng rồi.', 'A cigarette crossed out: 烟 is right.'), words: ['烟'] },
        { hz: '粗心', under: thing('rzburn', .9), lies: true, truth: '着火', words: ['粗心', '着火'] },
        { hz: '吸', under: thing('rzbreathe', .9), no: V('Hít một hơi sâu: 吸 đúng rồi.', 'A deep breath: 吸 is right.'), words: ['吸'] },
      ] },
      { said: V('Đúng! Lửa dưới chảo là 火. Lượt cuối.', 'Right! The flames under the pan are 火. Last one.'), stands: [
        { hz: '工资', under: thing('rzstove', .9), lies: true, truth: '火', words: ['工资', '火'] },
        { hz: '吸', under: thing('rzbreathe', .9), no: V('Không khí vào mũi: 吸 đúng rồi.', 'Air going in: 吸 is right.'), words: ['吸'] },
        { hz: '着火', under: thing('rzburn', .9), no: V('Bếp bốc cháy: 着火 đúng rồi.', 'A kitchen on fire: 着火 is right.'), words: ['着火'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '火', under: thing('rzstove', .9), no: V('Lửa bếp: 火 đúng rồi.', 'The fire of a stove: 火 is right.'), words: ['火'] },
        { hz: '着火', under: thing('rzburn', .9), no: V('Cháy thật: 着火 đúng rồi.', 'It is burning: 着火 is right.'), words: ['着火'] },
        { hz: '加班', under: thing('rzsmoke', .9), lies: true, truth: '烟', words: ['加班', '烟'] },
      ] },
    ],
  })),
  rv_s88a_hear1: square(heard(WARDEN, hearFour({
    row: FOUR_A, calls: CALLS_A, next: 'rv_s88a_ink1', name: () => WARDEN, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Bác bảo vệ bật máy ghi âm. Nghe từng câu rồi tới đúng hình!', 'The warden plays the recorded lines. Listen to each, and go to the right picture!'),
    after: V('Lửa bếp là một chuyện, cháy nhà là chuyện khác!', 'A stove fire is one thing, and a house on fire is another!'),
  }))),
  rv_s88a_ink1: square(mend({
    who: 'tripitaka', words: ['火', '着火', '烟', '吸'], trace: true, hide: true, next: 'rv_s88a_teach2',
    get only() { return { 着: PARTS.着, 烟: PARTS.烟, 吸: PARTS.吸 }; },
    holes: [
      { hz: '火', at: 0, caption: V('lửa', 'fire'), line: '火' },
      { hz: '着火', at: 0, caption: V('bốc cháy', 'to catch fire'), line: '着火' },
      { hz: '烟', at: 0, caption: V('khói, thuốc lá', 'smoke, cigarettes'), line: '烟' },
      { hz: '吸', at: 0, caption: V('hít, hút', 'to breathe in'), line: '吸' },
    ],
    say: i => [V('Mưa làm nhòe bảng tập! “LỬA”: 火.', 'Rain has smudged the board! “FIRE”: 火.'), V('“BỐC CHÁY”: chữ đầu, 着.', '“TO CATCH FIRE”: the first character, 着.'), V('“KHÓI”: 烟.', '“SMOKE”: 烟.'), V('“HÍT VÀO”: 吸.', '“TO BREATHE IN”: 吸.')][i],
    after: V('Bảng đọc được rồi. Còn hàng biển báo bên dưới!', 'The board can be read. The row of signs below is next!'),
  })),
  rv_s88a_teach2: square(teach({
    who: 'tripitaka', next: 'rv_s88a_read',
    list: [
      { ch: '险', word: '危险', only: PARTS.险, say: V('阝 có sẵn. Viết phần bên phải: 险, hiểm trở. 危 + 险: NGUY HIỂM!', '阝 is there. Write the right side: 险, risky. 危 + 险: DANGEROUS!'), does: alone('rzswim') },
      { ch: '禁', word: '禁止', only: PARTS.禁, say: V('林 rừng có sẵn. Viết 示 bên dưới: 禁, cấm. 禁 + 止 dừng: CẤM!', '林, a wood, is there. Write 示 under it: 禁, to ban. 禁 + 止, to stop: to FORBID!'), does: alone('rzmetro') },
      { ch: '许', word: '允许', only: PARTS.许, say: V('讠 lời nói có sẵn. Viết 午 bên phải: 许, cho. 允许: CHO PHÉP!', '讠, speech, is there. Write 午 on the right: 许, to let. 允许: to ALLOW!'), does: alone('rzallow') },
    ],
    after: V('禁止 là cấm, 允许 là cho phép, 不允许 thì lại là cấm.', '禁止 forbids, 允许 allows, and 不允许 forbids again.'),
  })),
  rv_s88a_read: square(readTo({
    who: 'sandy', name: V('Ba tấm biển rơi', 'Three fallen notices'), label: GO, button: HERE, words: ['危险', '禁止', '允许'], row: RULES, next: 'rv_s88a_hear2',
    say: V('Ba tấm biển rơi khỏi bảng. Đọc từng tấm: nó thuộc về hình nào?', 'Three notices fell off the board. Read each one: which picture does it belong to?'),
    after: V('Biển nào về chỗ nấy!', 'Every notice is back in its place!'),
    notices: [
      { line: 'rv_s88_swim', words: ['危险'], need: 'swim', meant: LINE_A.swim, said: V('Đúng: bơi một mình! Tấm tiếp theo.', 'Right: swimming alone! Next notice.') },
      { line: 'rv_s88_allow', words: ['允许'], need: 'allow', meant: LINE_A.allow, said: V('Đúng: có người giơ tay ngăn lại! Còn một tấm.', 'Right: a raised hand! One left.') },
      { line: 'rv_s88_metro', words: ['禁止'], need: 'metro', meant: LINE_A.metro, said: V('', '') },
    ],
  })),
  rv_s88a_hear2: square(heard(WARDEN, hearFour({
    row: RULES, calls: RULE_CALLS, next: 'rv_s88a_say', name: () => WARDEN, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Giờ không nhìn chữ nữa. Nghe bác bảo vệ đọc rồi tới đúng hình!', 'No text this time. Listen to the warden, and go to the right picture!'),
    after: V('Nghe là biết phải tránh gì!', 'You know by ear what to keep away from!'),
  }))),
  rv_s88a_say: square(counted(() => { turnA = 0; }, errands(beside(askA), {
    who: 'wukong', words: ['离开', '着火', '房子', '这里', '禁止', '吸', '允许', '孩子', '火'], whole: true, next: 'rv_s88a_ink2',
    after: V('Rời đi, không thuốc lá, không nghịch lửa: ba lời dặn rõ ràng.', 'Leave, no smoking, no playing with fire: three clear instructions.'), rounds: ASKS_A,
  }))),
  rv_s88a_ink2: square(mend({
    who: 'tripitaka', words: ['危险', '禁止', '允许', '烟'], hide: true, next: 'rv_s88a_drill',
    get only() { return { 险: PARTS.险, 禁: PARTS.禁, 许: PARTS.许, 烟: PARTS.烟 }; },
    holes: [
      { hz: '危险', at: 1, caption: V('nguy hiểm', 'dangerous'), line: '危险' },
      { hz: '禁止', at: 0, caption: V('cấm', 'to forbid'), line: '禁止' },
      { hz: '允许', at: 1, caption: V('cho phép', 'to allow'), line: '允许' },
      { hz: '烟', at: 0, caption: V('khói, thuốc lá', 'smoke, cigarettes'), line: '烟' },
    ],
    say: i => [V('Viết biển mới từ trí nhớ! “NGUY HIỂM”: chữ cuối, 险.', 'Write new signs from memory! “DANGEROUS”: the last character, 险.'), V('“CẤM”: chữ đầu, 禁.', '“TO FORBID”: the first character, 禁.'), V('“CHO PHÉP”: chữ cuối, 许.', '“TO ALLOW”: the last character, 许.'), V('“KHÓI”: 烟.', '“SMOKE”: 烟.')][i],
    after: V('Biển mới xong rồi. Giờ tập trên bàn!', 'The new signs are ready. Now for the drill on the table!'),
  })),
  rv_s88a_drill: square(heard(WARDEN, filling(SIGNS, DRILL, {
    label: V('Nghe rồi chọn đúng biển', 'Listen and choose the sign'), words: ['着火', '危险', '禁止', '允许'], next: 'rv_s88a_pig', button: V('Dựng biển này', 'Put up this sign'), slip: 'rzhalt',
    say: V('Mô hình trên bàn, bạn đứng ngoài. Nghe lời dặn rồi dựng đúng tấm biển!', 'The model is on the table and you stand outside it. Listen, and put up the right sign!'),
    oops: V('Mô hình dừng lại, bác bảo vệ nói lại lời dặn.', 'The model stops, and the warden says it again.'), after: V('Bốn lời dặn, bốn tấm biển!', 'Four instructions, four signs!'),
  }))),
  rv_s88a_pig: square(readable(lies({
    words: ['着火', '烟', '危险', '吸'], next: 'rv_s88a_end',
    say: V('Bát Giới đọc nhãn dưới từng hình. Khớp thì tới 对, không khớp thì tới 不对!', 'Pigsy reads out the label under each picture. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới hỏi nồi canh sôi có phải là cháy không. Bác bảo vệ bảo: vặn nhỏ lửa.', 'Pigsy asks if a boiling pot counts as a fire. The warden says: turn it down.'),
    rounds: [
      { line: lineOf('rv_s88_swim'), honest: true, words: ['危险'], no: V('Bơi một mình giữa sông: 很危险 nói đúng!', 'Alone in the river: 很危险 is true!'), scene: () => show('rzswim', 1.4, .1, .95) },
      { line: lineOf('rv_s88_burn'), honest: false, words: ['着火'], no: V('Đây chỉ là lửa bếp dưới cái chảo, đâu phải cháy bếp!', 'That is only a small stove under a pan, and no kitchen on fire!'), scene: () => show('rzstove', 1.4, .1, .95) },
      { line: lineOf('rv_s88_breathe'), honest: true, words: ['吸'], no: V('Đứng giữa cây hít sâu: 吸了一口新鲜空气 nói đúng!', 'A deep breath among trees: 吸了一口新鲜空气 is true!'), scene: () => show('rzbreathe', 1.4, .1, .95) },
      { line: lineOf('rv_s88_smoke'), honest: false, words: ['烟'], no: V('Đây là người bơi dưới sông, đâu có ai hút thuốc!', 'That is a swimmer in a river, and nobody is smoking!'), scene: () => show('rzswim', 1.4, .1, .95) },
    ],
  }))),
  rv_s88a_end: square({
    who: 'wukong', read: true, apart: true, next: 'rv_s88b_intro', watch: () => ROOM, card: () => wonCard(RED_A, g),
    enter: () => { show('rzlamps', -2.6, -3, .95); warden(.2, -2.6, { r: .1, mood: 'cheer' }); place(4.9, .6); tomorrow(...RED_A); sfx.win(); later(.6, () => say(lineOf('rv_s88_lamp'))); },
    say: V('这是灯，不是火: là đèn, không phải lửa. Nhưng còn một lời cảnh báo thật. Nghỉ ở đây hay đi tiếp?', '这是灯，不是火: these are lanterns and no fire. But one warning is real. Rest here, or go on?'),
  }),
};

// ---- Chapter 88B: The clear route -----------------------------------------------------------------------------------------------------------------
const FOUR_B: Row = {
  cool: one(0, 'rzcool', 'Một người nhắm tới mặt hồ yên ả: 先要冷静下来.', 'Somebody thinks of a still lake: 先要冷静下来.', .9),
  match: one(1, 'rzmatch', 'Quả bóng nằm dưới mưa, biển dừng giơ lên: 比赛停止了.', 'A ball in the rain and a stop sign: 比赛停止了.', .9),
  wallet: one(2, 'rzwallet', 'Người mất ví đứng trước một người đội mũ kê-pi: 去问问警察.', 'Somebody without a wallet before a peaked cap: 去问问警察.', .9),
  intime: one(3, 'rzintime', 'Kính lúp soi ra lỗi khi đồng hồ sắp điểm: 及时发现了问题.', 'A magnifying glass finds it just before the hour: 及时发现了问题.', .9),
};
const LINE_B = {
  wallet: V('我们去问问警察吧: hỏi CẢNH SÁT.', '我们去问问警察吧: ask the POLICE.'),
  match: V('比赛因为大雨停止了: trận đấu DỪNG LẠI.', '比赛因为大雨停止了: the match STOPPED.'),
  intime: V('他及时发现了这个问题: phát hiện KỊP THỜI.', '他及时发现了这个问题: found IN TIME.'),
  cool: V('我们先要冷静下来: trước hết phải BÌNH TĨNH.', '我们先要冷静下来: first be CALM.'),
  night: V('她不敢一个人在晚上出门: KHÔNG DÁM ra ngoài.', '她不敢一个人在晚上出门: she does not DARE to go out.'),
  brave: V('我们要勇敢面对困难: DŨNG CẢM trước khó khăn.', '我们要勇敢面对困难: be BRAVE in difficulty.'),
  knock: V('好像有人在敲门: có người GÕ cửa.', '好像有人在敲门: somebody is KNOCKING.'),
};
const CALLS_B: Call[] = [
  { need: 'match', words: ['停止'], short: 'rv_s88_match', full: 'rv_s88_match_not', meant: LINE_B.match },
  { need: 'cool', words: ['冷静'], short: 'rv_s88_cool', full: 'rv_s88_cool_not', meant: LINE_B.cool },
  { need: 'intime', words: ['及时'], short: 'rv_s88_intime', full: 'rv_s88_intime_not', meant: LINE_B.intime },
  { need: 'wallet', words: ['警察'], short: 'rv_s88_wallet', full: 'rv_s88_wallet_not', meant: LINE_B.wallet },
];
const COURAGE: Row = {
  knock: one(0, 'rzknock', 'Bàn tay gõ lên cánh cửa: 有人在敲门.', 'A fist on a door: 有人在敲门.', .9),
  spare: spare(1),
  brave: one(2, 'rzbrave', 'Một người đứng trước ngọn núi cao, giơ tay: 勇敢面对困难.', 'Somebody faces a high mountain, arm raised: 勇敢面对困难.', .9),
  night: one(3, 'rznight', 'Trăng lên, có người đứng nép trong cửa: 不敢晚上出门.', 'The moon is up and somebody stays in the doorway: 不敢晚上出门.', .9),
};
const COURAGE_CALLS: Call[] = [
  { need: 'night', words: ['敢'], short: 'rv_s88_night', full: 'rv_s88_night_not', meant: LINE_B.night },
  { need: 'knock', words: ['敲'], short: 'rv_s88_knock', full: 'rv_s88_knock_not', meant: LINE_B.knock },
  { need: 'brave', words: ['勇敢'], short: 'rv_s88_brave', full: 'rv_s88_brave_not', meant: LINE_B.brave },
];

let turnB = 0;
const askB = (): void => { warden(-3.6, .2, { r: .4, mood: turnB === 0 ? 'wave' : '' }); show('rzcrowd', 3.6, -.3, .7); };
const doB = acts(() => turnB, ['rzlampsoff', 'rzknock', 'rzcool'], 'rzhalt');
const actB = (_: string[], right: boolean): void => { doB(right); if (right) turnB++; };
const ASKS_B: Errand[] = [
  { slots: [['请大家', '请小狗'], ['停止', '开始'], ['表演', '洗澡']], want: ['请大家', '停止', '表演'], about: ['大家', '停止', '表演'], line: lineOf('rv_s88_ask_stop'), does: actB,
    say: V('Đội múa chưa nghe tin. Nói: XIN MỌI NGƯỜI NGỪNG BIỂU DIỄN.', 'The dancers have not heard. Say: EVERYBODY, PLEASE STOP THE SHOW.'), said: V('Đúng! Đèn tắt, trống im. Giờ hỏi xem ai đã nghe.', 'Right! Lights off, drums quiet. Now find out who has heard.'),
    gag: got => told(got.join(''), `Xin ${{ 请大家: 'mọi người', 请小狗: 'chó con' }[got[0]]} ${{ 停止: 'ngừng', 开始: 'bắt đầu' }[got[1]]} ${{ 表演: 'biểu diễn', 洗澡: 'tắm' }[got[2]]}.`, `${{ 请大家: 'Everybody', 请小狗: 'Puppy' }[got[0]]}, please ${{ 停止: 'stop', 开始: 'start' }[got[1]]} the ${{ 表演: 'show', 洗澡: 'bath' }[got[2]]}.`, [
      V('Chó con ngồi xuống, còn đội múa vẫn múa. MỌI NGƯỜI là 大家.', 'The puppy sits, and the dancers dance on. EVERYBODY is 大家.'), V('Trống càng đánh to hơn. NGỪNG là 停止.', 'The drums only get louder. To STOP is 停止.'), V('Bát Giới bọt xà phòng đầy đầu chạy ra. BIỂU DIỄN là 表演.', 'Pigsy runs out with soap in his ears. A SHOW is 表演.')], got, ['请大家', '停止', '表演']) },
  { slots: [['听到了', '睡着了'], ['就敲一下', '就吃一下'], ['桌子', '西瓜']], want: ['听到了', '就敲一下', '桌子'], about: ['听', '敲', '桌子'], line: lineOf('rv_s88_ask_knock'), does: actB,
    say: V('Không ai cần chạy về báo. Nói: NGHE THẤY RỒI THÌ GÕ BÀN MỘT CÁI.', 'Nobody has to run back to report. Say: IF YOU HEARD IT, KNOCK ONCE ON THE TABLE.'), said: V('Đúng! Cốc, cốc, cốc: ai cũng nghe rồi. Còn một câu.', 'Right! Knock, knock, knock: everybody heard. One more.'),
    gag: got => told(got.join(''), `${{ 听到了: 'Nghe thấy rồi', 睡着了: 'Ngủ rồi' }[got[0]]} thì ${{ 就敲一下: 'gõ', 就吃一下: 'ăn' }[got[1]]} ${{ 桌子: 'cái bàn', 西瓜: 'quả dưa hấu' }[got[2]]} một cái.`, `If you ${{ 听到了: 'heard it', 睡着了: 'are asleep' }[got[0]]}, ${{ 就敲一下: 'knock on', 就吃一下: 'take a bite of' }[got[1]]} the ${{ 桌子: 'table', 西瓜: 'watermelon' }[got[2]]}.`, [
      V('Bát Giới vừa ngáy vừa gõ, chẳng nghe được gì. NGHE THẤY là 听到.', 'Pigsy snores and knocks, and has heard nothing. To HEAR is 听到.'), V('Chân bàn mất một miếng. GÕ là 敲.', 'The table leg loses a bite. To KNOCK is 敲.'), V('Dưa kêu bộp bộp, bác bảo vệ không nghe ra. CÁI BÀN là 桌子.', 'The melon goes thud, and the warden cannot hear it. A TABLE is 桌子.')], got, ['听到了', '就敲一下', '桌子']) },
  { slots: [['我们', '老虎'], ['都要', '都不要'], ['冷静', '跳舞']], want: ['我们', '都要', '冷静'], about: ['我们', '要', '冷静'], line: lineOf('rv_s88_ask_calm'), does: actB,
    say: V('Có người hoảng lên. Nói: TẤT CẢ CHÚNG TA ĐỀU PHẢI BÌNH TĨNH.', 'Somebody begins to panic. Say: WE MUST ALL STAY CALM.'),
    gag: got => told(got.join(''), `${{ 我们: 'Chúng ta', 老虎: 'Những con hổ' }[got[0]]} ${{ 都要: 'đều phải', 都不要: 'đều đừng' }[got[1]]} ${{ 冷静: 'bình tĩnh', 跳舞: 'nhảy múa' }[got[2]]}.`, `${{ 我们: 'We', 老虎: 'The tigers' }[got[0]]} must all ${{ 都要: '', 都不要: 'not ' }[got[1]]}${{ 冷静: 'be calm', 跳舞: 'dance' }[got[2]]}.`, [
      V('Ai cũng ngoái lại tìm hổ, càng hoảng thêm. CHÚNG TA là 我们.', 'Everybody looks round for tigers and panics more. WE is 我们.'), V('Cả quảng trường la hét. ĐỀU PHẢI là 都要.', 'The whole square screams. MUST ALL is 都要.'), V('Bát Giới kéo cả hàng người giấy nhảy theo. BÌNH TĨNH là 冷静.', 'Pigsy leads the paper crowd in a dance. CALM is 冷静.')], got, ['我们', '都要', '冷静']) },
];

/** The officer's log with a word gone. */
const LOG: Scene[] = [
  { strip: 'rzseqrain', start: '比赛因为大雨□了。', want: '停止', signs: ['停止', '冷静', '警察'], line: 'rv_s88_match', words: ['停止'], about: V('Mưa trút xuống sân, quả bóng nằm yên.', 'Rain pours on the field, and the ball lies still.'), said: V('Đúng: mưa to thì trận đấu 停止. Dòng tiếp theo.', 'Right: the rain makes the match 停止. Next line.'),
    oops: { 冷静: ['rzcool', V('Trận đấu đâu có lo lắng mà cần bình tĩnh. Nó DỪNG LẠI: 停止!', 'A match is not upset and needs no calming. It STOPS: 停止!')], 警察: ['rzwallet', V('警察 là cảnh sát, một người. Trận đấu không “cảnh sát” được: 停止!', '警察 is a police officer, a person. The match STOPPED: 停止!')] } },
  { strip: 'rzseqfind', start: '他□发现了这个问题。', want: '及时', signs: ['警察', '停止', '及时'], line: 'rv_s88_intime', words: ['及时'], about: V('Đồng hồ sắp điểm, và lỗi vừa được tìm ra.', 'The clock is about to strike, and the fault has just been found.'), said: V('Đúng: vừa kịp lúc, 及时. Dòng cuối.', 'Right: just in time, 及时. Last line.'),
    oops: { 警察: ['rzwallet', V('Câu đã có 他 rồi, không cần thêm cảnh sát. Tìm ra KỊP THỜI: 及时!', 'The sentence has its 他 and needs no police. Found IN TIME: 及时!')], 停止: ['rzmatch', V('停止发现 là thôi không tìm nữa. Đây là tìm ra kịp lúc: 及时!', '停止 would end the finding. It was found in time: 及时!')] } },
  { strip: 'rzseqdoor', start: '好像有人在□门。', want: '敲', signs: ['敢', '敲', '及时'], line: 'rv_s88_knock', words: ['敲'], about: V('Có tiếng cốc cốc trên cánh cửa.', 'Knock, knock, says the door.'), said: V('', ''),
    oops: { 敢: ['rznight', V('敢 là dám. Hai chữ hơi giống nhau, nhưng bàn tay trên cửa là GÕ: 敲!', '敢 is to dare. The two look a little alike, but a hand on a door KNOCKS: 敲!')], 及时: ['rzintime', V('及时 là kịp thời, không làm gì được cái cửa. GÕ cửa: 敲!', '及时 is in time, and does nothing to a door. To KNOCK: 敲!')] } },
];

type Point = 'school' | 'line' | 'bridge' | 'smoke';
const POINTS: Spot<Point>[] = [
  { k: 'bridge', x: -4.2, open: 'rzqrbridge', full: 'rzlrbridge', is: V('Chỗ này: cây cầu qua sông.', 'This place: the bridge over the river.') },
  { k: 'smoke', x: -1.4, open: 'rzqrsmoke', full: 'rzlrsmoke', is: V('Chỗ này có khói: không bao giờ đi về phía khói!', 'There is smoke here: never walk towards smoke!') },
  { k: 'school', x: 1.4, open: 'rzqrschool', full: 'rzlrschool', is: V('Chỗ này: cổng trường.', 'This place: the school gate.') },
  { k: 'line', x: 4.2, open: 'rzqrline', full: 'rzlrline', is: V('Chỗ này: hàng người dừng trước vạch.', 'This place: the crowd stops at a line.') },
];
/** The meeting point changes in the second rehearsal. Nobody is ever sent to the smoke. */
const ROUTE: Told<Point>[] = [
  { need: 'school', key: 'rv_s88_to_school', words: ['警察'], meant: V('请跟着警察走到学校门口: theo CẢNH SÁT tới cổng trường.', '请跟着警察走到学校门口: follow the POLICE to the school gate.'), said: V('Đúng: cả đoàn tới cổng trường! Nghe lệnh tiếp.', 'Right: the crowd is at the school gate! Listen for the next order.') },
  { need: 'line', key: 'rv_s88_to_line', words: ['停止'], meant: V('请停止，先别过线: DỪNG LẠI trước vạch.', '请停止，先别过线: STOP before the line.'), said: V('Đúng: dừng ở vạch! Tập lại lần nữa, với chỗ hẹn mới.', 'Right: they halt at the line! Rehearse again, with a new meeting point.') },
  { need: 'bridge', key: 'rv_s88_to_bridge', words: ['冷静'], meant: V('地方换了，请冷静地走到桥边: đổi chỗ, BÌNH TĨNH đi tới cầu.', '地方换了，请冷静地走到桥边: a new place, so walk CALMLY to the bridge.'), said: V('', '') },
];

const TWO: Record<string, Step> = {
  rv_s88b_intro: square(halves(tell({
    who: 'villager', name: () => WARDEN, line: () => 'rv_s88_path_talk', next: 'rv_s88b_teach1', watch: ROOM,
    enter: () => { fresh(); show('rzcrowd', -2.6, -3, .95); warden(.2, -2.6, { r: -.2, mood: 'wave' }); show('nbradio', 2.4, -2.8, .9); place(4.9, .7); },
    text: () => V('Đài làng vừa hỏi: nếu có chuyện thật, đi lối nào? Bác bảo vệ bày đám người giấy lên bàn.', 'The radio asks: if it were real, which way out? The warden sets a paper crowd on the table.'),
  }))),
  rv_s88b_teach1: square(teach({
    who: 'sandy', next: 'rv_s88b_signs',
    list: [
      { ch: '警', word: '警察', only: PARTS.警, say: V('敬 có sẵn. Viết 言 bên dưới: 警, cảnh báo. 警 + 察 xem xét: CẢNH SÁT!', '敬 is there. Write 言 under it: 警, to warn. 警 + 察, to look into: the POLICE!'), does: alone('rzwallet') },
      { ch: '停', word: '停止', only: PARTS.停, say: V('亻 có sẵn. Viết 亭 bên phải: 停, đứng lại. 停 + 止: NGỪNG!', '亻 is there. Write 亭 on the right: 停, to halt. 停 + 止: to STOP!'), does: alone('rzmatch') },
      { ch: '及', word: '及时', say: V('及: với tay cho kịp. 及 + 时 lúc: KỊP THỜI!', '及 is to reach. 及 + 时, the time: IN TIME!'), does: alone('rzintime') },
      { ch: '静', word: '冷静', only: PARTS.静, say: V('青 có sẵn. Viết 争 bên phải: 静, yên. 冷 lạnh + 静: BÌNH TĨNH!', '青 is there. Write 争 on the right: 静, still. 冷, cool, + 静: CALM!'), does: alone('rzcool') },
    ],
    after: V('警察 đã tới 及时: nhớ 冷静, và 停止 khi được bảo.', 'The 警察 came 及时: stay 冷静, and 停止 when told.'),
  })),
  rv_s88b_signs: square(impostor({
    who: 'sandy', words: ['警察', '停止', '及时', '冷静', '粗心', '重点', '工资'], next: 'rv_s88b_hear1',
    say: V('Nhật ký trực bị dán nhầm nhãn, mỗi lượt một nhãn sai. Cái nào?', 'The duty log has wrong labels, one each time. Which one?'),
    after: V('Nhật ký đúng rồi. Giờ nghe đài đọc!', 'The log is right. Now listen to the radio!'),
    rounds: [
      { said: V('Đúng! Người đội mũ kê-pi là 警察. Thêm lượt nữa.', 'Right! The peaked cap is a 警察. Once more.'), stands: [
        { hz: '停止', under: thing('rzmatch', .9), no: V('Biển dừng dưới mưa: 停止 đúng rồi.', 'A stop sign in the rain: 停止 is right.'), words: ['停止'] },
        { hz: '重点', under: thing('rzwallet', .9), lies: true, truth: '警察', words: ['重点', '警察'] },
        { hz: '冷静', under: thing('rzcool', .9), no: V('Mặt hồ yên ả: 冷静 đúng rồi.', 'A still lake: 冷静 is right.'), words: ['冷静'] },
      ] },
      { said: V('Đúng! Sát giờ mà vẫn tìm ra là 及时. Lượt cuối.', 'Right! Found just before the hour is 及时. Last one.'), stands: [
        { hz: '粗心', under: thing('rzintime', .9), lies: true, truth: '及时', words: ['粗心', '及时'] },
        { hz: '警察', under: thing('rzwallet', .9), no: V('Mũ kê-pi, huy hiệu vàng: 警察 đúng rồi.', 'A peaked cap and a badge: 警察 is right.'), words: ['警察'] },
        { hz: '停止', under: thing('rzmatch', .9), no: V('Trận đấu nghỉ vì mưa: 停止 đúng rồi.', 'Rain ends the match: 停止 is right.'), words: ['停止'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '及时', under: thing('rzintime', .9), no: V('Vừa kịp lúc: 及时 đúng rồi.', 'Just in time: 及时 is right.'), words: ['及时'] },
        { hz: '警察', under: thing('rzwallet', .9), no: V('Cảnh sát: 警察 đúng rồi.', 'The police: 警察 is right.'), words: ['警察'] },
        { hz: '工资', under: thing('rzcool', .9), lies: true, truth: '冷静', words: ['工资', '冷静'] },
      ] },
    ],
  })),
  rv_s88b_hear1: square(heard(RADIO, hearFour({
    row: FOUR_B, calls: CALLS_B, next: 'rv_s88b_ink1', name: () => RADIO, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Đài làng đọc bốn mẩu tin. Nghe rồi tới đúng hình!', 'The village radio reads four reports. Listen, and go to the right picture!'),
    after: V('Bốn mẩu tin, không lẫn mẩu nào!', 'Four reports, and none mixed up!'),
  }))),
  rv_s88b_ink1: square(mend({
    who: 'tripitaka', words: ['警察', '停止', '及时', '冷静'], trace: true, hide: true, next: 'rv_s88b_teach2',
    get only() { return { 警: PARTS.警, 停: PARTS.停, 静: PARTS.静 }; },
    holes: [
      { hz: '警察', at: 0, caption: V('cảnh sát', 'the police'), line: '警察' },
      { hz: '停止', at: 0, caption: V('ngừng lại', 'to stop'), line: '停止' },
      { hz: '及时', at: 0, caption: V('kịp thời', 'in time'), line: '及时' },
      { hz: '冷静', at: 1, caption: V('bình tĩnh', 'calm'), line: '冷静' },
    ],
    say: i => [V('Nhật ký trực còn ô trống! “CẢNH SÁT”: chữ đầu, 警.', 'The duty log has gaps! “THE POLICE”: the first character, 警.'), V('“NGỪNG LẠI”: chữ đầu, 停.', '“TO STOP”: the first character, 停.'), V('“KỊP THỜI”: chữ đầu, 及.', '“IN TIME”: the first character, 及.'), V('“BÌNH TĨNH”: chữ cuối, 静.', '“CALM”: the last character, 静.')][i],
    after: V('Nhật ký đủ chữ. Nhưng người giấy còn run!', 'The log is complete. But the paper crowd still trembles!'),
  })),
  rv_s88b_teach2: square(teach({
    who: 'tripitaka', next: 'rv_s88b_read',
    list: [
      { ch: '敢', word: '敢', only: PARTS.敢, say: V('Bên trái có sẵn. Viết 攵 bên phải: 敢, DÁM!', 'The left side is there. Write 攵 on the right: 敢, to DARE!'), does: alone('rznight') },
      { ch: '勇', word: '勇敢', only: PARTS.勇, say: V('Phần trên có sẵn. Viết 力 sức bên dưới: 勇. 勇 + 敢: DŨNG CẢM!', 'The top is there. Write 力, strength, under it: 勇. 勇 + 敢: BRAVE!'), does: alone('rzbrave') },
      { ch: '敲', word: '敲', only: PARTS.敲, say: V('高 có sẵn. Viết 攴, bàn tay cầm que: 敲, GÕ!', '高 is there. Write 攴, a hand with a stick: 敲, to KNOCK!'), does: alone('rzknock') },
    ],
    after: V('勇敢 không phải là chạy vào khói. 勇敢 là 敢 dừng lại và 敲 bàn báo tin.', 'To be 勇敢 is not to run into smoke. It is to 敢 stop, and to 敲 on the table.'),
  })),
  rv_s88b_read: square(readTo({
    who: 'sandy', name: V('Ba mẩu giấy trên bàn', 'Three slips on the table'), label: GO, button: HERE, words: ['敢', '勇敢', '敲'], row: COURAGE, next: 'rv_s88b_hear2',
    say: V('Người giấy viết ba mẩu giấy. Đọc từng mẩu: nó nói về hình nào?', 'The paper crowd wrote three slips. Read each one: which picture is it about?'),
    after: V('Mẩu giấy nào hình nấy!', 'Every slip has its picture!'),
    notices: [
      { line: 'rv_s88_knock', words: ['敲'], need: 'knock', meant: LINE_B.knock, said: V('Đúng: cốc cốc trên cửa! Mẩu tiếp theo.', 'Right: a knock on the door! Next slip.') },
      { line: 'rv_s88_brave', words: ['勇敢'], need: 'brave', meant: LINE_B.brave, said: V('Đúng: trước ngọn núi cao! Còn một mẩu.', 'Right: before the high mountain! One left.') },
      { line: 'rv_s88_night', words: ['敢'], need: 'night', meant: LINE_B.night, said: V('', '') },
    ],
  })),
  rv_s88b_hear2: square(heard(WARDEN, hearFour({
    row: COURAGE, calls: COURAGE_CALLS, next: 'rv_s88b_say', name: () => WARDEN, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Bác bảo vệ đọc lại các mẩu giấy. Nghe rồi tới đúng hình!', 'The warden reads the slips aloud. Listen, and go to the right picture!'),
    after: V('Dám hay không dám, nghe là rõ!', 'Daring or not, you can hear it!'),
  }))),
  rv_s88b_say: square(counted(() => { turnB = 0; }, errands(beside(askB), {
    who: 'wukong', words: ['大家', '停止', '表演', '听', '敲', '桌子', '我们', '要', '冷静'], whole: true, next: 'rv_s88b_ink2',
    after: V('Một tiếng gõ bàn là đủ: tin đã nhận, không ai phải quay lại.', 'One knock is enough: the message is received, and nobody has to go back.'), rounds: ASKS_B,
  }))),
  rv_s88b_ink2: square(mend({
    who: 'tripitaka', words: ['敢', '勇敢', '敲', '停止'], hide: true, next: 'rv_s88b_log',
    get only() { return { 敢: PARTS.敢, 勇: PARTS.勇, 敲: PARTS.敲, 停: PARTS.停 }; },
    holes: [
      { hz: '敢', at: 0, caption: V('dám', 'to dare'), line: '敢' },
      { hz: '勇敢', at: 0, caption: V('dũng cảm', 'brave'), line: '勇敢' },
      { hz: '敲', at: 0, caption: V('gõ', 'to knock'), line: '敲' },
      { hz: '停止', at: 0, caption: V('ngừng lại', 'to stop'), line: '停止' },
    ],
    say: i => [V('Viết thẻ nhắc từ trí nhớ! “DÁM”: 敢.', 'Write the cue cards from memory! “TO DARE”: 敢.'), V('“DŨNG CẢM”: chữ đầu, 勇.', '“BRAVE”: the first character, 勇.'), V('“GÕ”: 敲.', '“TO KNOCK”: 敲.'), V('“NGỪNG LẠI”: chữ đầu, 停.', '“TO STOP”: the first character, 停.')][i],
    after: V('Thẻ nhắc xong rồi. Nhật ký còn ba dòng thiếu chữ.', 'The cue cards are ready. Three lines of the log still lack a word.'),
  })),
  rv_s88b_log: square(finishing(LOG, {
    who: 'sandy', name: () => V('Nhật ký thiếu chữ', 'The log with holes'), label: HOLE, words: ['停止', '及时', '敲'], next: 'rv_s88b_route', ask: CHOOSE, size: .95, from: .45,
    after: V('Nhật ký kể đúng chuyện rồi!', 'The log tells it right!'),
  })),
  rv_s88b_route: square(heard(WARDEN, filling(POINTS, ROUTE, {
    label: V('Nghe rồi đưa đoàn tới đúng chỗ', 'Listen and send the crowd there'), words: ['警察', '停止', '冷静'], next: 'rv_s88b_path', button: V('Đưa tới đây', 'Send them here'), slip: 'rzhalt',
    say: V('Đám người giấy đợi lệnh. Nghe bác bảo vệ, rồi đưa đoàn tới đúng chỗ trên bàn!', 'The paper crowd waits for orders. Listen to the warden, and send it to the right place on the table!'),
    oops: V('Mô hình dừng lại, bác bảo vệ nói lại.', 'The model stops, and the warden says it again.'), after: V('Chỗ hẹn đổi mà không ai lạc!', 'The meeting point changed, and nobody got lost!'),
  }))),
  rv_s88b_path: square(chosen({
    label: V('Lối nào đúng?', 'Which way is right?'), next: 'rv_s88b_pig', line: 'rv_s88_route', then: 'rv_s88_safe', button: V('Đi lối này', 'Take this way'),
    say: V('Mô hình có hai cửa. Hình nào làm đúng lời vừa nghe?', 'The model has two doors. Which picture does what you hear?'),
    after: V('Tránh xa khói, ra cửa bên phải: đủ người!', 'Away from the smoke, out on the right: all present!'),
    boards: [
      { k: 'left', what: 'rzwayleft', no: V('Mũi tên này đi thẳng vào khói! 左边有烟: bên trái có khói. Dừng mô hình lại!', 'This arrow walks straight into the smoke! 左边有烟: the smoke is on the left. Halt the model!') },
      { k: 'stay', what: 'rzwaystay', no: V('Đoàn đứng yên giữa phòng trong khi khói lan tới. Lời dặn là 从右边走: đi lối bên phải!', 'The crowd stands still while the smoke comes nearer. The order is 从右边走: go by the right!') },
      { k: 'right', what: 'rzwayright' },
    ],
  })),
  rv_s88b_pig: square(readable(lies({
    words: ['勇敢', '停止', '警察', '敲'], next: 'rv_s88b_end',
    say: V('Bát Giới đọc báo cáo cuộc tập. Khớp thì tới 对, không khớp thì tới 不对!', 'Pigsy reads out the drill report. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới gõ bàn ba lần: một lần báo có mặt, hai lần đòi cơm.', 'Pigsy knocks three times: once to say he is present, and twice for dinner.'),
    rounds: [
      { line: lineOf('rv_s88_brave'), honest: false, words: ['勇敢'], no: V('Người này nép trong cửa, chưa dám ra. Đâu phải cảnh dũng cảm!', 'This one stays in the doorway and does not dare to go. That is not being brave!'), scene: () => show('rznight', 1.4, .1, .95) },
      { line: lineOf('rv_s88_wallet'), honest: true, words: ['警察'], no: V('Mất ví thì hỏi người đội mũ kê-pi: 问问警察 nói đúng!', 'A lost wallet and a peaked cap: 问问警察 is true!'), scene: () => show('rzwallet', 1.4, .1, .95) },
      { line: lineOf('rv_s88_match'), honest: true, words: ['停止'], no: V('Mưa và biển dừng: 比赛停止了 nói đúng!', 'Rain and a stop sign: 比赛停止了 is true!'), scene: () => show('rzmatch', 1.4, .1, .95) },
      { line: lineOf('rv_s88_knock'), honest: false, words: ['敲'], no: V('Đây là người đứng trước núi cao, đâu có cánh cửa nào mà gõ!', 'That is somebody before a mountain, and there is no door to knock on!'), scene: () => show('rzbrave', 1.4, .1, .95) },
    ],
  }))),
  rv_s88b_end: square({
    who: 'wukong', read: true, apart: true, next: 'rv_s88c_intro', watch: () => ROOM, card: () => wonCard(RED_B, g),
    enter: () => { show('rzcrowd', -2.6, -3, .95); warden(.2, -2.6, { r: .1, mood: 'cheer' }); place(4.9, .6); tomorrow(...RED_B); sfx.win(); later(.6, () => say(lineOf('rv_s88_safe'))); },
    say: V('大家都及时离开了: đủ người, đèn vẫn tắt. Nhưng tờ thông báo còn thiếu chữ. Nghỉ ở đây hay đi tiếp?', '大家都及时离开了: all present, and the lanterns still off. But the notice lacks some words. Rest here, or go on?'),
  }),
};

// ---- Chapter 88C: The missing condition ----------------------------------------------------------------------------------------------------------
const FOUR_C: Row = {
  remind: one(0, 'rzremind', 'Một người nói với bạn về tờ lịch họp: 提醒我明天开会.', 'Somebody tells a friend about a meeting: 提醒我明天开会.', .9),
  hurry: one(1, 'rzhurry', 'Chạy vội, đồng hồ sắp điểm: 否则要迟到了.', 'Running, and the clock is about to strike: 否则要迟到了.', .9),
  exam: one(2, 'rzexam', 'Tờ giấy thi, đồng hồ, biển chấm than: 千万别迟到.', 'An exam paper, a clock and a warning: 千万别迟到.', .9),
  spare: spare(3),
};
const LINE_C = {
  exam: V('明天考试，千万别迟到: TUYỆT ĐỐI đừng muộn.', '明天考试，千万别迟到: WHATEVER YOU DO, don’t be late.'),
  remind: V('谢谢你提醒我明天开会: cảm ơn đã NHẮC.', '谢谢你提醒我明天开会: thanks for REMINDING me.'),
  hurry: V('你快一点儿，否则要迟到了: NẾU KHÔNG sẽ muộn.', '你快一点儿，否则要迟到了: OR ELSE you will be late.'),
  late: V('太晚了，我不得不回家了: ĐÀNH PHẢI về.', '太晚了，我不得不回家了: I HAVE NO CHOICE BUT to go home.'),
  foot: V('他脚疼，走路不便: đi lại BẤT TIỆN.', '他脚疼，走路不便: walking is INCONVENIENT.'),
  promise: V('我保证明天一定准时到: BẢO ĐẢM đúng giờ.', '我保证明天一定准时到: I PROMISE to be on time.'),
};
const CALLS_C: Call[] = [
  { need: 'exam', words: ['千万'], short: 'rv_s88_exam', full: 'rv_s88_exam_not', meant: LINE_C.exam },
  { need: 'remind', words: ['提醒'], short: 'rv_s88_remind', full: 'rv_s88_remind_not', meant: LINE_C.remind },
  { need: 'hurry', words: ['否则'], short: 'rv_s88_hurry', full: 'rv_s88_hurry_not', meant: LINE_C.hurry },
];
const EXCUSE: Row = {
  promise: one(0, 'rzpromise', 'Giơ tay hứa, đồng hồ đúng giờ: 我保证准时到.', 'A raised hand and a clock on the hour: 我保证准时到.', .9),
  spare: spare(1),
  late: one(2, 'rzlate', 'Khuya rồi, mũi tên về nhà: 不得不回家.', 'Late at night, with an arrow home: 不得不回家.', .9),
  foot: one(3, 'rzfoot', 'Chân băng bó, tay chống gậy: 走路不便.', 'A bandaged foot and a stick: 走路不便.', .9),
};
const EXCUSE_CALLS: Call[] = [
  { need: 'foot', words: ['不便'], short: 'rv_s88_foot', full: 'rv_s88_foot_not', meant: LINE_C.foot },
  { need: 'promise', words: ['保证'], short: 'rv_s88_promise', full: 'rv_s88_promise_not', meant: LINE_C.promise },
  { need: 'late', words: ['不得不'], short: 'rv_s88_late', full: 'rv_s88_late_not', meant: LINE_C.late },
];

let turnC = 0;
const askC = (): void => { warden(-3.6, .2, { r: .4, mood: turnC === 0 ? 'wave' : '' }); show('rzmixed', 3.6, -.3, .7); };
const doC = acts(() => turnC, ['rzlnshut', 'rzremind', 'rzlnnews'], 'rzhalt');
const actC = (_: string[], right: boolean): void => { doC(right); if (right) turnC++; };
const ASKS_C: Errand[] = [
  { slots: [['千万', '有时候'], ['别', '快'], ['进去', '睡觉']], want: ['千万', '别', '进去'], about: ['千万', '别', '进去'], line: lineOf('rv_s88_ask_never'), does: actC,
    say: V('Nhà kho đèn đang khóa. Nói: TUYỆT ĐỐI ĐỪNG VÀO TRONG.', 'The lantern store is closed off. Say: WHATEVER YOU DO, DON’T GO IN.'), said: V('Đúng! Không ai bước qua rào. Giờ nhờ người báo giúp.', 'Right! Nobody passes the barrier. Now ask for help.'),
    gag: got => told(got.join(''), `${{ 千万: 'Nhất định', 有时候: 'Thỉnh thoảng' }[got[0]]} ${{ 别: 'đừng', 快: 'mau' }[got[1]]} ${{ 进去: 'vào trong', 睡觉: 'đi ngủ' }[got[2]]}.`, `${{ 千万: 'Be sure', 有时候: 'Sometimes' }[got[0]]}: ${{ 别: 'don’t', 快: 'quickly' }[got[1]]} ${{ 进去: 'go in', 睡觉: 'go to sleep' }[got[2]]}.`, [
      V('“Thỉnh thoảng” thôi à? Bát Giới đã thò một chân vào. TUYỆT ĐỐI là 千万.', 'Only “sometimes”? Pigsy already has one foot inside. WHATEVER YOU DO is 千万.'), V('Cả hàng người ùa tới rào, bác bảo vệ phải giơ biển 停. ĐỪNG là 别.', 'The whole queue rushes the barrier, and the warden holds up 停. DON’T is 别.'), V('Không ai dám chợp mắt, mà rào vẫn có người trèo. VÀO TRONG là 进去.', 'Nobody dares to nod off, and somebody still climbs the barrier. To GO IN is 进去.')], got, ['千万', '别', '进去']) },
  { slots: [['请你', '请猫'], ['提醒', '洗洗'], ['大家', '香蕉']], want: ['请你', '提醒', '大家'], about: ['你', '提醒', '大家'], line: lineOf('rv_s88_ask_remind'), does: actC,
    say: V('Tiểu Mãn sắp đi qua chợ. Nói: NHỜ BẠN NHẮC MỌI NGƯỜI.', 'Xiaoman is about to cross the market. Say: PLEASE REMIND EVERYBODY.'), said: V('Đúng! Cả chợ biết tin. Còn lời hứa cuối.', 'Right! The whole market knows. One promise left.'),
    gag: got => told(got.join(''), `Nhờ ${{ 请你: 'bạn', 请猫: 'con mèo' }[got[0]]} ${{ 提醒: 'nhắc', 洗洗: 'rửa' }[got[1]]} ${{ 大家: 'mọi người', 香蕉: 'quả chuối' }[got[2]]}.`, `Would ${{ 请你: 'you', 请猫: 'the cat' }[got[0]]} please ${{ 提醒: 'remind', 洗洗: 'wash' }[got[1]]} ${{ 大家: 'everybody', 香蕉: 'the banana' }[got[2]]}.`, [
      V('Con mèo ngáp một cái rồi quên luôn. BẠN là 你.', 'The cat yawns and forgets. YOU is 你.'), V('Ai cũng ướt sũng mà chẳng ai biết tin. NHẮC là 提醒.', 'Everybody is dripping, and nobody has the news. To REMIND is 提醒.'), V('Quả chuối được báo tin rất kỹ. MỌI NGƯỜI là 大家.', 'The banana is told all about it. EVERYBODY is 大家.')], got, ['请你', '提醒', '大家']) },
  { slots: [['我保证', '我听说'], ['马上', '明年'], ['通知你', '吃掉你']], want: ['我保证', '马上', '通知你'], about: ['保证', '马上', '通知'], line: lineOf('rv_s88_ask_promise'), does: actC,
    say: V('Một bà cụ hỏi bao giờ đèn sáng lại. Nói: TÔI BẢO ĐẢM SẼ BÁO CHO BÀ NGAY.', 'An old lady asks when the lanterns will shine again. Say: I PROMISE TO LET YOU KNOW AT ONCE.'),
    gag: got => told(got.join(''), `Tôi ${{ 我保证: 'bảo đảm', 我听说: 'nghe nói' }[got[0]]} ${{ 马上: 'ngay lập tức', 明年: 'sang năm' }[got[1]]} sẽ ${{ 通知你: 'báo cho bạn', 吃掉你: 'ăn thịt bạn' }[got[2]]}.`, `I ${{ 我保证: 'promise to', 我听说: 'hear I will' }[got[0]]} ${{ 通知你: 'let you know', 吃掉你: 'eat you up' }[got[2]]} ${{ 马上: 'at once', 明年: 'next year' }[got[1]]}.`, [
      V('“Nghe nói” thì ai mà tin được. BẢO ĐẢM là 保证.', 'Nobody can rely on “I hear”. To PROMISE is 保证.'), V('Bà cụ ngồi xuống ghế, chuẩn bị đợi cả năm. NGAY là 马上.', 'The old lady sits down to wait a year. AT ONCE is 马上.'), V('Bà cụ giơ gậy lên, Bát Giới chạy mất dép. BÁO TIN là 通知.', 'The old lady lifts her stick, and Pigsy runs. To LET KNOW is 通知.')], got, ['我保证', '马上', '通知你']) },
];

type News = 'dark' | 'news' | 'slow' | 'shut';
const BOARD: Spot<News>[] = [
  { k: 'news', x: -4.2, open: 'rzqnnews', full: 'rzlnnews', is: V('Ô này: cái loa và tờ giấy có chữ “mới”.', 'This part: a loudspeaker and a sheet that says “new”.') },
  { k: 'shut', x: -1.4, open: 'rzqnshut', full: 'rzlnshut', is: V('Ô này: cánh cửa có rào chắn và biển cảnh báo.', 'This part: a door behind a barrier, with a warning.') },
  { k: 'dark', x: 1.4, open: 'rzqndark', full: 'rzlndark', is: V('Ô này: dàn lồng đèn đã tắt.', 'This part: the lanterns are off.') },
  { k: 'slow', x: 4.2, open: 'rzqnslow', full: 'rzlnslow', is: V('Ô này: người đi chậm trên đường tối.', 'This part: people walk slowly on a dark road.') },
];
const NOTICE: Told<News>[] = [
  { need: 'dark', key: 'rv_s88_to_dark', words: ['不得不'], meant: V('我们不得不先关灯: ĐÀNH PHẢI tắt đèn trước.', '我们不得不先关灯: we HAVE NO CHOICE BUT to turn off the lanterns.'), said: V('Đúng: đèn tắt! Đoạn tiếp theo.', 'Right: lanterns off! Next part.') },
  { need: 'slow', key: 'rv_s88_to_slow', words: ['不便'], meant: V('晚上走路不便，请慢慢走: đi lại BẤT TIỆN, đi chậm thôi.', '晚上走路不便，请慢慢走: walking is INCONVENIENT, so go slowly.'), said: V('Đúng: bất tiện một chút thôi, chưa phải nguy hiểm! Còn hai đoạn.', 'Right: a little inconvenient, and no danger! Two parts left.') },
  { need: 'shut', key: 'rv_s88_to_shut', words: ['千万', '否则'], meant: V('千万别进去，否则会有危险: TUYỆT ĐỐI đừng vào, NẾU KHÔNG sẽ nguy hiểm.', '千万别进去，否则会有危险: don’t go in WHATEVER YOU DO, OR ELSE there is danger.'), said: V('Đúng: cửa này mới là nguy hiểm thật! Đoạn cuối.', 'Right: this door is the real danger! The last part.') },
  { need: 'news', key: 'rv_s88_to_news', words: ['保证'], meant: V('有了新消息，我保证通知大家: BẢO ĐẢM sẽ báo tin mới.', '有了新消息，我保证通知大家: a PROMISE to tell everybody the news.'), said: V('', '') },
];

/** The notice with its hinge words gone: how firm it is, what follows if not, what cannot be helped, what is only a trouble. */
const HOLES: Scene[] = [
  { strip: 'rzseqexam', start: '明天考试，□别迟到。', want: '千万', signs: ['千万', '不便', '保证'], line: 'rv_s88_exam', words: ['千万'], about: V('Tờ giấy thi và chiếc đồng hồ.', 'An exam paper and a clock.'), said: V('Đúng: 千万 đi với 别. Dòng tiếp theo.', 'Right: 千万 goes with 别. Next line.'),
    oops: { 不便: ['rzfoot', V('不便 là bất tiện. Ở đây cần một lời dặn thật mạnh trước 别: 千万!', '不便 is inconvenient. Before 别 comes a strong warning: 千万!')], 保证: ['rzpromise', V('保证 là hứa. Người ta đang DẶN bạn, không hứa hộ bạn: 千万!', '保证 is to promise. Here somebody WARNS you: 千万!')] } },
  { strip: 'rzseqhurry', start: '你快一点儿，□要迟到了。', want: '否则', signs: ['提醒', '否则', '保证'], line: 'rv_s88_hurry', words: ['否则'], about: V('Chạy vội, chỉ còn hai phút.', 'Running, with two minutes left.'), said: V('Đúng: không nhanh thì muộn, 否则. Còn hai dòng.', 'Right: hurry, 否则 you are late. Two lines left.'),
    oops: { 提醒: ['rzremind', V('提醒 là nhắc. Câu này nối hai vế: nhanh lên, NẾU KHÔNG sẽ muộn: 否则!', '提醒 is to remind. This joins two halves: be quick, OR ELSE be late: 否则!')], 保证: ['rzpromise', V('Không ai bảo đảm là sẽ muộn cả! NẾU KHÔNG THÌ: 否则!', 'Nobody promises to be late! OR ELSE: 否则!')] } },
  { strip: 'rzseqlate', start: '太晚了，我□回家了。', want: '不得不', signs: ['不便', '千万', '不得不'], line: 'rv_s88_late', words: ['不得不'], about: V('Trăng đã lên cao, nhà ở cuối đường.', 'The moon is high, and home is down the road.'), said: V('Đúng: không muốn cũng phải về, 不得不. Dòng cuối.', 'Right: like it or not, 不得不. Last line.'),
    oops: { 不便: ['rzfoot', V('不便 là khó đi lại. Người này đi được, chỉ là ĐÀNH PHẢI về: 不得不!', '不便 means it is hard to move. This one can walk, but HAS NO CHOICE: 不得不!')], 千万: ['rzexam', V('千万 dùng để dặn người khác. Nói về mình thì là 不得不!', '千万 is for warning others. About oneself it is 不得不!')] } },
  { strip: 'rzseqfoot', start: '他脚疼，走路□。', want: '不便', signs: ['否则', '不便', '提醒'], line: 'rv_s88_foot', words: ['不便'], about: V('Cái chân băng bó.', 'A bandaged foot.'), said: V('', ''),
    oops: { 否则: ['rzhurry', V('否则 phải có vế sau. Đau chân thì đi lại BẤT TIỆN: 不便!', '否则 needs another half after it. With a sore foot, walking is INCONVENIENT: 不便!')], 提醒: ['rzremind', V('Đi bộ không nhắc ai cả. Đau chân thì BẤT TIỆN: 不便!', 'Walking reminds nobody. With a sore foot it is INCONVENIENT: 不便!')] } },
];

const THREE: Record<string, Step> = {
  rv_s88c_intro: square(halves(tell({
    who: 'villager', name: () => WARDEN, line: () => 'rv_s88_missing', next: 'rv_s88c_teach1', watch: ROOM,
    enter: () => { fresh(); show('rzmixed', -2.6, -3, .95); warden(.2, -2.6, { r: -.2, mood: 'wave' }); show('rzlampsoff', 2.6, -3, .95); place(4.9, .7); },
    text: () => V('Hai tờ thông báo dính vào nhau, rơi mất mấy chữ nhỏ. Chính mấy chữ ấy nói khi nào mới nguy hiểm.', 'Two notices stuck together and lost some small words. Those words say when there is danger.'),
  }))),
  rv_s88c_teach1: square(teach({
    who: 'sandy', next: 'rv_s88c_signs',
    list: [
      { ch: '万', word: '千万', say: V('千 nghìn + 万 vạn: dặn cả nghìn vạn lần. 千万别: TUYỆT ĐỐI đừng!', '千, a thousand, + 万, ten thousand: told ten thousand times. 千万别: WHATEVER YOU DO, don’t!'), does: alone('rzexam') },
      { ch: '醒', word: '提醒', only: PARTS.醒, say: V('Phần trái có sẵn. Viết phần còn lại: 醒, tỉnh. 提 nhấc lên + 醒: NHẮC NHỞ!', 'The left is there. Write the rest: 醒, awake. 提, to raise, + 醒: to REMIND!'), does: alone('rzremind') },
      { ch: '则', word: '否则', only: PARTS.则, say: V('贝 có sẵn. Viết 刂 bên phải: 则, thì. 否 không + 则: NẾU KHÔNG THÌ!', '贝 is there. Write 刂 on the right: 则, then. 否, not, + 则: OR ELSE!'), does: alone('rzhurry') },
    ],
    after: V('千万 dặn trước, 否则 nói điều sẽ xảy ra nếu không nghe.', '千万 gives the warning, and 否则 says what follows if you don’t listen.'),
  })),
  rv_s88c_signs: square(impostor({
    who: 'sandy', words: ['千万', '提醒', '否则', '工资', '粗心', '加班'], next: 'rv_s88c_hear1',
    say: V('Mấy chữ rơi được dán lại vội, mỗi lượt một chữ nhầm. Chữ nào?', 'The fallen words were pasted back in a hurry, one of them wrong each time. Which one?'),
    after: V('Chữ nào về chỗ nấy. Giờ nghe bản ghi âm gốc!', 'Every word is in its place. Now listen to the first recording!'),
    rounds: [
      { said: V('Đúng! Nói cho bạn nhớ là 提醒. Thêm lượt nữa.', 'Right! Telling a friend is 提醒. Once more.'), stands: [
        { hz: '千万', under: thing('rzexam', .9), no: V('Lời dặn trước ngày thi: 千万 đúng rồi.', 'A warning before an exam: 千万 is right.'), words: ['千万'] },
        { hz: '否则', under: thing('rzhurry', .9), no: V('Không nhanh thì muộn: 否则 đúng rồi.', 'Hurry, or be late: 否则 is right.'), words: ['否则'] },
        { hz: '工资', under: thing('rzremind', .9), lies: true, truth: '提醒', words: ['工资', '提醒'] },
      ] },
      { said: V('Đúng! Lời dặn thật mạnh là 千万. Lượt cuối.', 'Right! The strong warning is 千万. Last one.'), stands: [
        { hz: '粗心', under: thing('rzexam', .9), lies: true, truth: '千万', words: ['粗心', '千万'] },
        { hz: '提醒', under: thing('rzremind', .9), no: V('Nhắc bạn đi họp: 提醒 đúng rồi.', 'A friend is told of a meeting: 提醒 is right.'), words: ['提醒'] },
        { hz: '否则', under: thing('rzhurry', .9), no: V('Chỉ còn hai phút: 否则 đúng rồi.', 'Two minutes left: 否则 is right.'), words: ['否则'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '提醒', under: thing('rzremind', .9), no: V('Nhắc nhau: 提醒 đúng rồi.', 'A reminder: 提醒 is right.'), words: ['提醒'] },
        { hz: '加班', under: thing('rzhurry', .9), lies: true, truth: '否则', words: ['加班', '否则'] },
        { hz: '千万', under: thing('rzexam', .9), no: V('Đừng quên giờ thi: 千万 đúng rồi.', 'Mind the exam: 千万 is right.'), words: ['千万'] },
      ] },
    ],
  })),
  rv_s88c_hear1: square(heard(RADIO, hearFour({
    row: FOUR_C, calls: CALLS_C, next: 'rv_s88c_ink1', name: () => RADIO, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Đài làng phát từng câu mẫu. Nghe rồi tới đúng hình!', 'The radio plays one model sentence at a time. Listen, and go to the right picture!'),
    after: V('Dặn, nhắc, hậu quả: phân ra hết!', 'A warning, a reminder, a consequence: all told apart!'),
  }))),
  rv_s88c_ink1: square(mend({
    who: 'tripitaka', words: ['千万', '提醒', '否则'], trace: true, hide: true, next: 'rv_s88c_teach2',
    get only() { return { 醒: PARTS.醒, 则: PARTS.则 }; },
    holes: [
      { hz: '千万', at: 1, caption: V('tuyệt đối, nhất định', 'whatever you do'), line: '千万' },
      { hz: '提醒', at: 1, caption: V('nhắc nhở', 'to remind'), line: '提醒' },
      { hz: '否则', at: 1, caption: V('nếu không thì', 'or else'), line: '否则' },
    ],
    say: i => [V('Vá tờ thông báo! “TUYỆT ĐỐI”: chữ cuối, 万.', 'Mend the notice! “WHATEVER YOU DO”: the last character, 万.'), V('“NHẮC NHỞ”: chữ cuối, 醒.', '“TO REMIND”: the last character, 醒.'), V('“NẾU KHÔNG THÌ”: chữ cuối, 则.', '“OR ELSE”: the last character, 则.')][i],
    after: V('Nửa trên vá xong. Còn nửa dưới của tờ giấy!', 'The top half is mended. The bottom half is left!'),
  })),
  rv_s88c_teach2: square(teach({
    who: 'tripitaka', next: 'rv_s88c_read',
    list: [
      { ch: '得', word: '不得不', only: PARTS.得, say: V('彳 có sẵn. Viết phần bên phải: 得. 不得不, hai lần 不: ĐÀNH PHẢI!', '彳 is there. Write the right side: 得. 不得不, with 不 twice: to HAVE NO CHOICE!'), does: alone('rzlate') },
      { ch: '便', word: '不便', only: PARTS.便, say: V('更 có sẵn. Viết 亻 bên trái: 便, tiện. 不 + 便: BẤT TIỆN!', '更 is there. Write 亻 on the left: 便, handy. 不 + 便: INCONVENIENT!'), does: alone('rzfoot') },
      { ch: '证', word: '保证', only: PARTS.证, say: V('讠 lời nói có sẵn. Viết 正 bên phải: 证. 保 giữ + 证: BẢO ĐẢM!', '讠, speech, is there. Write 正 on the right: 证. 保, to keep, + 证: to GUARANTEE!'), does: alone('rzpromise') },
    ],
    after: V('不便 chỉ là phiền một lúc. 保证 là lời hứa phải giữ.', '不便 is a passing trouble. 保证 is a promise to keep.'),
  })),
  rv_s88c_read: square(readTo({
    who: 'sandy', name: V('Ba lời nhắn của dân làng', 'Three messages from the village'), label: GO, button: HERE, words: ['不得不', '不便', '保证'], row: EXCUSE, next: 'rv_s88c_hear2',
    say: V('Ba người nhắn cho bác bảo vệ. Đọc từng lời: nó nói về hình nào?', 'Three people left the warden a message. Read each one: which picture is it about?'),
    after: V('Lời nhắn nào người nấy!', 'Every message has its sender!'),
    notices: [
      { line: 'rv_s88_late', words: ['不得不'], need: 'late', meant: LINE_C.late, said: V('Đúng: khuya rồi! Lời tiếp theo.', 'Right: it is late! Next message.') },
      { line: 'rv_s88_foot', words: ['不便'], need: 'foot', meant: LINE_C.foot, said: V('Đúng: cái chân đau! Còn một lời.', 'Right: the sore foot! One left.') },
      { line: 'rv_s88_promise', words: ['保证'], need: 'promise', meant: LINE_C.promise, said: V('', '') },
    ],
  })),
  rv_s88c_hear2: square(heard(WARDEN, hearFour({
    row: EXCUSE, calls: EXCUSE_CALLS, next: 'rv_s88c_say', name: () => WARDEN, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Bác bảo vệ đọc lại lời nhắn. Nghe rồi tới đúng hình!', 'The warden reads the messages aloud. Listen, and go to the right picture!'),
    after: V('Bất tiện, đành phải, bảo đảm: nghe là phân biệt được!', 'A trouble, a must, a promise: you can hear the difference!'),
  }))),
  rv_s88c_say: square(counted(() => { turnC = 0; }, errands(beside(askC), {
    who: 'wukong', words: ['千万', '别', '进去', '你', '提醒', '大家', '保证', '马上', '通知'], whole: true, next: 'rv_s88c_ink2',
    after: V('Một lời dặn, một lời nhờ, một lời hứa.', 'One warning, one request, one promise.'), rounds: ASKS_C,
  }))),
  rv_s88c_ink2: square(mend({
    who: 'tripitaka', words: ['不得不', '不便', '保证', '否则'], hide: true, next: 'rv_s88c_board',
    get only() { return { 得: PARTS.得, 便: PARTS.便, 证: PARTS.证, 则: PARTS.则 }; },
    holes: [
      { hz: '不得不', at: 1, caption: V('đành phải', 'to have no choice but to'), line: '不得不' },
      { hz: '不便', at: 1, caption: V('bất tiện', 'inconvenient'), line: '不便' },
      { hz: '保证', at: 1, caption: V('bảo đảm', 'to guarantee'), line: '保证' },
      { hz: '否则', at: 1, caption: V('nếu không thì', 'or else'), line: '否则' },
    ],
    say: i => [V('Viết bản mới từ trí nhớ! “ĐÀNH PHẢI”: chữ giữa, 得.', 'Write the new notice from memory! “NO CHOICE BUT TO”: the middle character, 得.'), V('“BẤT TIỆN”: chữ cuối, 便.', '“INCONVENIENT”: the last character, 便.'), V('“BẢO ĐẢM”: chữ cuối, 证.', '“TO GUARANTEE”: the last character, 证.'), V('“NẾU KHÔNG THÌ”: chữ cuối, 则.', '“OR ELSE”: the last character, 则.')][i],
    after: V('Đủ chữ rồi. Giờ xếp từng đoạn vào bảng!', 'No word is missing. Now put each part on the board!'),
  })),
  rv_s88c_board: square(heard(WARDEN, filling(BOARD, NOTICE, {
    label: V('Nghe rồi chọn đúng ô', 'Listen and choose the part'), words: ['不得不', '不便', '千万', '否则', '保证'], next: 'rv_s88c_holes', button: V('Gắn vào ô này', 'Pin it here'), slip: 'rzhalt',
    say: V('Bảng tin có bốn ô trống. Nghe từng đoạn rồi gắn vào đúng ô!', 'The board has four empty parts. Listen to each passage, and pin it where it belongs!'),
    oops: V('Chưa khớp, bác bảo vệ đọc lại đoạn ấy.', 'It does not fit, so the warden reads the passage again.'), after: V('Chỗ nào bất tiện, chỗ nào nguy hiểm: rõ ràng!', 'What is a trouble and what is a danger: now it is clear!'),
  }))),
  rv_s88c_holes: square(finishing(HOLES, {
    who: 'sandy', name: () => V('Bản nháp bị thủng', 'The draft with holes'), label: HOLE, words: ['千万', '否则', '不得不', '不便'], next: 'rv_s88c_pair', ask: CHOOSE, size: .95, from: .45,
    after: V('Mấy chữ nhỏ về đủ, câu nào cũng đứng vững!', 'The small words are back, and every sentence stands!'),
  })),
  rv_s88c_pair: square(chosen({
    label: V('Cặp nào đúng?', 'Which pair is right?'), next: 'rv_s88c_pig', line: 'rv_s88_two', then: 'rv_s88_apart', button: V('Treo cặp này', 'Hang this pair'),
    say: V('In lại hai tờ thông báo. Cặp nào khớp với câu vừa nghe?', 'The two notices are printed again. Which pair fits the sentence you hear?'),
    after: V('Lễ hội một tờ, cảnh báo một tờ: hết hiểu nhầm!', 'One sheet for the festival and one for the warning: no more mix-up!'),
    boards: [
      { k: 'same', what: 'rzpairsame', no: V('Cả hai tờ đều cảnh báo nguy hiểm! Phải có một tờ 节日通知 cho lễ hội.', 'Both sheets warn of danger! One must be the 节日通知, for the festival.') },
      { k: 'right', what: 'rzpairright' },
      { k: 'mix', what: 'rzpairmix', no: V('Tờ nào cũng vừa có đèn vừa có lửa: đúng cái lỗi ban đầu! Hai tin phải ở hai tờ.', 'Each sheet has a lantern and a flame: that was the first mistake! Two messages need two sheets.') },
    ],
  })),
  rv_s88c_pig: square(readable(lies({
    words: ['保证', '不便', '提醒', '不得不'], next: 'rv_s88c_film',
    say: V('Bát Giới đọc thử lần cuối. Khớp thì tới 对, không khớp thì tới 不对!', 'Pigsy reads it all once more. If it fits its picture, walk to 对. If not, to 不对!'),
    after: V('Bát Giới bảo đảm sẽ không ăn vụng nữa, trừ khi 不得不.', 'Pigsy guarantees he will steal no more snacks, unless he 不得不.'),
    rounds: [
      { line: lineOf('rv_s88_remind'), honest: true, words: ['提醒'], no: V('Người này nhắc bạn đi họp: 提醒我 nói đúng!', 'A friend is told of the meeting: 提醒我 is true!'), scene: () => show('rzremind', 1.4, .1, .95) },
      { line: lineOf('rv_s88_promise'), honest: false, words: ['保证'], no: V('Đây là người chân đau chống gậy, đâu có ai giơ tay hứa!', 'That is somebody with a sore foot and a stick, and nobody is promising!'), scene: () => show('rzfoot', 1.4, .1, .95) },
      { line: lineOf('rv_s88_foot'), honest: false, words: ['不便'], no: V('Đây là người về nhà lúc khuya, chân đi vẫn khỏe!', 'That is somebody going home late, on two good feet!'), scene: () => show('rzlate', 1.4, .1, .95) },
      { line: lineOf('rv_s88_late'), honest: true, words: ['不得不'], no: V('Trăng lên, mũi tên về nhà: 不得不回家 nói đúng!', 'The moon is up and the arrow points home: 不得不回家 is true!'), scene: () => show('rzlate', 1.4, .1, .95) },
    ],
  }))),
  rv_s88c_film: square(halves(tell({
    who: 'villager', name: () => WARDEN, line: () => 'rv_s88_zero', next: 'rv_s88c_end', watch: ROOM,
    enter: () => { fresh(); show('rzzero', -2.2, -2.8, 1.05); warden(.6, -2.6, { r: -.3 }); show('rzlampsoff', 2.8, -3, .9); place(5.1, .8); },
    text: () => V('Bảng điểm danh ghi số 0. Bác bảo vệ cho gọi người đi khảo sát.', 'The official count says 0. The warden calls for a survey.'),
  }))),
  rv_s88c_end: square({
    who: 'wukong', read: true, apart: true, next: 'rv_s89a_intro', watch: () => ROOM, card: () => wonCard(RED_C, g),
    buttons: () => [{ text: V('Chơi lại chặng này', 'Play this stage again'), key: 'N', press: () => to('rv_s88a_intro') }],
    enter: () => { show('rzpairright', -2.4, -2.8, 1); warden(.4, -2.6, { r: .1, mood: 'cheer' }); show('rzlampsoff', 2.8, -3, .9); place(5, .7); tomorrow(...RED_C); sfx.win(); later(.6, () => say(lineOf('rv_s88_wait'))); },
    say: V('灯先不开，等新的通知: đèn còn tắt, chờ thông báo mới. Sao số người lại là không? Chơi lại chặng này, hay nghỉ ở đây?', '灯先不开，等新的通知: the lanterns stay off until the new notice. And why is the count zero? Play this stage again, or rest here?'),
  }),
};

for (const [steps, from] of [[ONE, 'rv_s88a_intro'], [TWO, 'rv_s88b_intro'], [THREE, 'rv_s88c_intro']] as const) onMeadow(steps, from, V('Thông báo đỏ', 'The red announcement'));
