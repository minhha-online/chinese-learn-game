// A relay with no runners (design/stage-85-plan.md): Stage 85, the thirty-second of Land 4 (HSK 4).
// Chapter 85A sends the puppet that is tired to the bench, chapter 85B reads the order of the moves and tells a steady habit from one great effort, and chapter 85C reads the coach's diary and finds the day with no signal.
import { say, sfx } from '../audio';
import { lineOf } from '../content/content';
import { PARTS, wonCard } from '../play/cards';
import { mend } from '../play/mend';
import { order as errands, type Errand } from '../play/order';
import { V, g, solved, to, type Step, type Target } from '../play/play';
import { clearCloth, spread, type Guest, type Thing } from '../world/picnic';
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
export const RELAY_A = ['健身', '健身房', '汗', '力气', '强', '轻松', '放松'];
export const RELAY_B = ['功夫', '抬头', '举', '压', '感', '养成', '加强'];
export const RELAY_C = ['好处', '坏处', '懒', '老是', '偶尔', '往往'];

type Both = ReturnType<typeof V>;
const COACH = V('Thầy huấn luyện viên', 'The coach'), OPERATOR = V('Người trực đài', 'The relay operator');

/** In the old exercise hall, in the afternoon. */
const hall = (s: Step): Step => { const { enter } = s; return at('gym')(Object.assign(s, { enter: () => { hour(.3); enter?.(); } })); };
/** Somebody else than the one who stands there is heard. */
const heard = (who: Both, s: Step): Step => Object.assign(s, { name: () => who });
type Put = (x: number, z: number, more?: Partial<Guest>) => void;
const coach: Put = (x, z, more = {}) => put('teacher', x, z, more), operator: Put = (x, z, more = {}) => put('operator', x, z, more), pig: Put = (x, z, more = {}) => put('pigsy', x, z, more);
/** Shows one thing alone while a character is taught. */
const alone = (what: Thing, size = 1.05) => (): void => { clearCloth(); show(what, 0, -2, size); shine(); };
/** What a chapter's orders do: somebody is glad when it is right, and Pigsy is handed a fan when it is not. */
const acts = (glad: Put, turn: () => number, good: readonly Thing[]) => (right: boolean): void => {
  clearCloth(); if (right) glad(-1.6, .3, { r: .4, mood: 'cheer' }); else pig(-1.5, .3, { r: .3, mood: 'sad' });
  show(right ? good[turn()] : 'zrfan', 1.2, 0, .9); poof(right);
};
/** A jar with a question mark stands among the things to listen for: nobody speaks of it. */
const spare = (i: number): Row[string] => one(i, 'bmspare', 'Cái lọ có dấu hỏi. Không ai nhắc tới nó.', 'A jar with a question mark. Nobody spoke of it.', .9);
const FIND = V('Nghe rồi tìm đúng hình', 'Listen and find the picture'), THIS = V('Hình này', 'This one'), MORE = V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.');
const GO = V('Đọc rồi tới đúng hình', 'Read and go there'), HERE = V('Đặt ở đây', 'Put it here');
const GOLD = [0xffc23a, 0xfff1cf, 0xff8a2a];

// ---- Chapter 85A: Rest is a command --------------------------------------------------------------------------------------------------------
const FOUR_A: Row = {
  fit: one(0, 'zrfit', 'Chiều muộn, một người chạy trong công viên: 下班后去公园健身.', 'At sunset somebody runs in the park: 下班后去公园健身.', .9),
  gym: one(1, 'zrgym', 'Một ngôi nhà mới có tấm biển và cái tạ: 新开了一家健身房.', 'A new house with a sign and a weight: 新开了一家健身房.', .9),
  sweat: one(2, 'zrsweat', 'Đầu một người đầy giọt nước: 满头都是汗.', 'Drops all over somebody’s head: 满头都是汗.', .9),
  heavy: one(3, 'zrheavy', 'Một người đẩy cái thùng to mà không nổi: 我没力气搬.', 'Somebody cannot shift a great box: 我没力气搬.', .9),
};
const LINE_A = {
  fit: V('他下班后经常去公园健身: anh ấy TẬP THỂ DỤC.', '他下班后经常去公园健身: he WORKS OUT.'),
  gym: V('我家楼下新开了一家健身房: một PHÒNG GYM.', '我家楼下新开了一家健身房: a GYM.'),
  sweat: V('跑完步后，他满头都是汗: MỒ HÔI.', '跑完步后，他满头都是汗: SWEAT.'),
  power: V('我没力气搬: không còn SỨC LỰC.', '我没力气搬: no STRENGTH.'),
  strong: V('他的学习能力很强: rất GIỎI, MẠNH.', '他的学习能力很强: very STRONG.'),
  easy: V('考完试以后很轻松: NHẸ NHÕM.', '考完试以后很轻松: RELAXED.'),
  unwind: V('回家听听音乐放松一下: THƯ GIÃN.', '回家听听音乐放松一下: to RELAX.'),
};
const CALLS_A: Call[] = [
  { need: 'sweat', words: ['汗'], short: 'rv_s85_sweat', full: 'rv_s85_sweat_not', meant: LINE_A.sweat },
  { need: 'gym', words: ['健身房'], short: 'rv_s85_gym', full: 'rv_s85_gym_not', meant: LINE_A.gym },
  { need: 'heavy', words: ['力气'], short: 'rv_s85_power', full: 'rv_s85_power_not', meant: LINE_A.power },
  { need: 'fit', words: ['健身'], short: 'rv_s85_fit', full: 'rv_s85_fit_not', meant: LINE_A.fit },
];
const SPOTS_A: Row = {
  strong: one(0, 'zrstrong', 'Một người học giỏi, sách vở và ba ngôi sao: 学习能力很强.', 'A fine student with books and three stars: 学习能力很强.', .9),
  easy: one(1, 'zreasy', 'Bài thi chấm đúng hết, người thi cười nhẹ nhõm: 考完试很轻松.', 'A paper all ticked, and an easy smile: 考完试很轻松.', .9),
  spare: spare(2),
  unwind: one(3, 'zrmusic', 'Buổi tối, một người đeo tai nghe trên ghế dài: 听听音乐放松一下.', 'At night, headphones on a sofa: 听听音乐放松一下.', .9),
};
const SPOT_CALLS_A: Call[] = [
  { need: 'easy', words: ['轻松'], short: 'rv_s85_easy', full: 'rv_s85_easy_not', meant: LINE_A.easy },
  { need: 'strong', words: ['强'], short: 'rv_s85_strong', full: 'rv_s85_strong_not', meant: LINE_A.strong },
  { need: 'unwind', words: ['放松'], short: 'rv_s85_unwind', full: 'rv_s85_unwind_not', meant: LINE_A.unwind },
];

let turnA = 0;
const askA = (): void => { coach(-3.6, .2, { r: .4, mood: turnA === 0 ? 'wave' : '' }); show((['zrmusic', 'zrheavy', 'zrsweat'] as const)[turnA] ?? 'zrsweat', 3.6, -.3, .7); };
const doA = acts(coach, () => turnA, ['zrmusic', 'zrheavy', 'zrsweat']);
const actA = (_: string[], right: boolean): void => { doA(right); if (right) turnA++; };
const ASKS_A: Errand[] = [
  { slots: [['请让他', '请让鱼'], ['放松', '吃掉'], ['一下', '一百块']], want: ['请让他', '放松', '一下'], about: ['让', '放松', '一下'], line: lineOf('rv_s85_ask_relax'), does: actA,
    say: V('Vận động viên giấy mệt lử. Nói: HÃY ĐỂ ANH ẤY THƯ GIÃN MỘT CHÚT.', 'The paper athlete is worn out. Say: PLEASE LET HIM RELAX A BIT.'), said: V('Đúng! Thầy bật nhạc. Giờ xem anh ấy còn bao nhiêu sức.', 'Right! The coach puts on music. Now, how much strength has he left?'),
    gag: got => told(got.join(''), `${{ 请让他: 'Hãy để anh ấy', 请让鱼: 'Hãy để con cá' }[got[0]]} ${{ 放松: 'thư giãn', 吃掉: 'ăn hết' }[got[1]]} ${{ 一下: 'một chút', 一百块: 'một trăm tệ' }[got[2]]}.`, `${{ 请让他: 'Let him', 请让鱼: 'Let the fish' }[got[0]]} ${{ 放松: 'relax', 吃掉: 'eat up' }[got[1]]} ${{ 一下: 'a bit', 一百块: 'a hundred kuai' }[got[2]]}.`, [
      V('Con cá trong bể quẫy đuôi, còn anh ấy vẫn chạy. ANH ẤY là 他.', 'A fish in a bowl flaps its tail, and he runs on. HIM is 他.'), V('Anh ấy ngoạm luôn chiếc ghế dài. THƯ GIÃN là 放松.', 'He takes a bite out of the bench. To RELAX is 放松.'), V('Thầy móc túi đếm tiền, đài đứt tiếng. MỘT CHÚT là 一下.', 'The coach counts his money, and the radio goes quiet. A BIT is 一下.')], got, ['请让他', '放松', '一下']) },
  { slots: [['他', '那只鱼'], ['没力气', '没牙刷'], ['了', '冰箱']], want: ['他', '没力气', '了'], about: ['他', '力气', '了'], line: lineOf('rv_s85_ask_tired'), does: actA,
    say: V('Anh ấy đẩy chiếc ghế mà không nổi. Nói: ANH ẤY HẾT SỨC RỒI.', 'He cannot even push the chair. Say: HE HAS NO STRENGTH LEFT.'), said: V('Đúng! Thầy ghi vào sổ. Còn mồ hôi nữa.', 'Right! The coach writes it down. There is still the sweat.'),
    gag: got => told(got.join(''), `${{ 他: 'Anh ấy', 那只鱼: 'Con cá kia' }[got[0]]} ${{ 没力气: 'hết sức', 没牙刷: 'không có bàn chải' }[got[1]]} ${{ 了: 'rồi', 冰箱: 'tủ lạnh' }[got[2]]}.`, `${{ 他: 'He', 那只鱼: 'That fish' }[got[0]]} ${{ 没力气: 'has no strength', 没牙刷: 'has no toothbrush' }[got[1]]} ${{ 了: 'now', 冰箱: 'fridge' }[got[2]]}.`, [
      V('Con cá thì vẫn khoẻ re, bơi vòng quanh. ANH ẤY là 他.', 'The fish is as strong as ever and swims in rings. HE is 他.'), V('Bát Giới đưa bàn chải cho cả nhà. SỨC LỰC là 力气.', 'Pigsy hands a toothbrush to everybody. STRENGTH is 力气.'), V('Ai đó mở tủ lạnh ra nghỉ mát. RỒI, ở cuối câu, là 了.', 'Somebody opens the fridge to cool off. NOW, at the end, is 了.')], got, ['他', '没力气', '了']) },
  { slots: [['他出了', '它卖了'], ['很多', '一把'], ['汗', '椅子']], want: ['他出了', '很多', '汗'], about: ['出', '很', '汗'], line: lineOf('rv_s85_ask_sweat'), does: actA,
    say: V('Cái khăn ướt sũng. Nói: ANH ẤY RA RẤT NHIỀU MỒ HÔI.', 'The towel is soaked through. Say: HE SWEATED A LOT.'),
    gag: got => told(got.join(''), `${{ 他出了: 'Anh ấy ra', 它卖了: 'Nó bán' }[got[0]]} ${{ 很多: 'rất nhiều', 一把: 'một cái' }[got[1]]} ${{ 汗: 'mồ hôi', 椅子: 'ghế' }[got[2]]}.`, `${{ 他出了: 'He sweated out', 它卖了: 'It sold' }[got[0]]} ${{ 很多: 'a lot of', 一把: 'one' }[got[1]]} ${{ 汗: 'sweat', 椅子: 'chairs' }[got[2]]}.`, [
      V('Cái đài mở quầy hàng giữa phòng tập. ANH ẤY RA là 他出了.', 'The radio opens a stall in the middle of the hall. HE GAVE OFF is 他出了.'), V('Một cái gì cơ? Thầy xoè tay đếm. RẤT NHIỀU là 很多.', 'One what? The coach counts on his fingers. A LOT is 很多.'), V('Ghế rơi lộp độp từ trán xuống. MỒ HÔI là 汗.', 'Chairs drop from his forehead. SWEAT is 汗.')], got, ['他出了', '很多', '汗']) },
];

type Seat = 'sweat' | 'weak' | 'calm' | 'strong';
const SEATS: Spot<Seat>[] = [
  { k: 'calm', x: -4.2, open: 'zrpcalm', full: 'zrrcalm', is: V('Con rối đang cười nhẹ nhõm, không mồ hôi.', 'This puppet smiles easily, and does not sweat.') },
  { k: 'sweat', x: -1.4, open: 'zrpsweat', full: 'zrrsweat', is: V('Con rối này đầy mồ hôi.', 'This puppet is covered in sweat.') },
  { k: 'strong', x: 1.4, open: 'zrpstrong', full: 'zrrstrong', is: V('Con rối này đang gồng tay, còn khoẻ lắm.', 'This puppet flexes, and is still strong.') },
  { k: 'weak', x: 4.2, open: 'zrpweak', full: 'zrrweak', is: V('Con rối này gục đầu, buông hai tay.', 'This puppet hangs its head and arms.') },
];
const RESTS: Told<Seat>[] = [
  { need: 'sweat', key: 'rv_s85_rest_sweat', words: ['汗'], meant: V('满头是汗的那个人累了: người đầy MỒ HÔI.', '满头是汗的那个人累了: the one covered in SWEAT.'), said: V('Đúng: anh ấy ngồi xuống lau mồ hôi! Còn hai con rối.', 'Right: he sits down to wipe the sweat! Two puppets left.') },
  { need: 'weak', key: 'rv_s85_rest_weak', words: ['力气'], meant: V('没力气的人: người HẾT SỨC.', '没力气的人: the one with no STRENGTH left.'), said: V('Đúng: được ngồi nghỉ rồi! Còn một.', 'Right: a seat at last! One left.') },
  { need: 'calm', key: 'rv_s85_rest_calm', words: ['轻松'], meant: V('很轻松的人: người đang THOẢI MÁI.', '很轻松的人: the RELAXED one.'), said: V('', '') },
];

const ONE: Record<string, Step> = {
  rv_s85a_intro: hall(halves(tell({
    who: 'villager', name: () => OPERATOR, line: () => 'rv_s85_hello', next: 'rv_s85a_teach1', watch: ROOM,
    enter: () => { fresh(); show('zrrelay', -2.5, -3.2, 1); show('zrathlete', -.3, -2.6, 1.05); operator(1.6, -2.6, { r: -.3, mood: 'wave' }); coach(3, -2.7, { r: -.5 }); place(5, .7); },
    text: () => V('Mọi bản tin mất tích đều từ phòng tập cũ. Cái đài tiếp sóng chỉ chạy khi vận động viên giấy còn cử động, mà anh ấy mệt lử vì chẳng ai bảo dừng.', 'Every missing report came from the old exercise hall. The relay works only while a paper athlete moves, and he is worn out, as nobody told him to stop.'),
  }))),
  rv_s85a_teach1: hall(teach({
    who: 'sandy', next: 'rv_s85a_signs',
    list: [
      { ch: '健', word: '健身', only: PARTS.健, say: V('亻 người có sẵn. Viết 建 xây bên phải: 健, khoẻ. 健 + 身 thân: TẬP THỂ HÌNH!', '亻, a person, is there. Write 建, to build, on the right: 健, healthy. 健 + 身, the body: to WORK OUT!'), does: alone('zrfit') },
      { ch: '房', word: '健身房', only: PARTS.房, say: V('户 cửa ở trên có sẵn. Viết 方 ở dưới: 房, gian nhà. 健身 + 房: PHÒNG GYM!', '户, a door, is above. Write 方 below: 房, a room. 健身 + 房: a GYM!'), does: alone('zrgym') },
      { ch: '汗', word: '汗', only: PARTS.汗, say: V('氵 nước có sẵn. Viết 干 bên phải: 汗, MỒ HÔI!', '氵, water, is there. Write 干 on the right: 汗, SWEAT!'), does: alone('zrsweat') },
      { ch: '力', word: '力气', say: V('Hai nét như cánh tay gồng lên: 力, sức. 力 + 气 hơi: SỨC LỰC!', 'Two strokes like a flexed arm: 力, force. 力 + 气, breath: STRENGTH!'), does: alone('zrheavy') },
    ],
    after: V('健身 làm ra 汗, mà cạn 力气 thì phải nghỉ.', '健身 makes 汗, and when the 力气 is gone, you rest.'),
  })),
  rv_s85a_signs: hall(impostor({
    who: 'sandy', words: ['健身', '健身房', '汗', '力气', '广播', '网页', '记者'], next: 'rv_s85a_hear1',
    say: V('Nhãn trên tường phòng tập bị đổi lung tung, mỗi lượt sai một cái. Cái nào?', 'The labels on the wall of the hall are mixed up, and each time one is wrong. Which one?'),
    after: V('Nhãn đúng hết rồi. Giờ nghe nhé!', 'The labels are right. Now listen!'),
    rounds: [
      { said: V('Đúng! Những giọt trên trán là 汗. Thêm lượt nữa.', 'Right! The drops on the forehead are 汗. Once more.'), stands: [
        { hz: '健身', under: thing('zrfit', .9), no: V('Chạy bộ sau giờ làm: 健身 đúng rồi.', 'A run after work: 健身 is right.'), words: ['健身'] },
        { hz: '网页', under: thing('zrsweat', .9), lies: true, truth: '汗', words: ['网页', '汗'] },
        { hz: '力气', under: thing('zrheavy', .9), no: V('Đẩy không nổi cái thùng: 力气 đúng rồi.', 'The box will not budge: 力气 is right.'), words: ['力气'] },
      ] },
      { said: V('Đúng! Ngôi nhà treo tạ là 健身房. Lượt cuối.', 'Right! The house with the weights is a 健身房. Last one.'), stands: [
        { hz: '广播', under: thing('zrgym', .9), lies: true, truth: '健身房', words: ['广播', '健身房'] },
        { hz: '汗', under: thing('zrsweat', .9), no: V('Đầu đầy giọt: 汗 đúng rồi.', 'Drops all over: 汗 is right.'), words: ['汗'] },
        { hz: '健身', under: thing('zrfit', .9), no: V('Người chạy trong công viên: 健身 đúng rồi.', 'A runner in the park: 健身 is right.'), words: ['健身'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '健身房', under: thing('zrgym', .9), no: V('Nhà treo tạ: 健身房 đúng rồi.', 'A house with weights: 健身房 is right.'), words: ['健身房'] },
        { hz: '汗', under: thing('zrsweat', .9), no: V('Mồ hôi nhễ nhại: 汗 đúng rồi.', 'Dripping with sweat: 汗 is right.'), words: ['汗'] },
        { hz: '记者', under: thing('zrheavy', .9), lies: true, truth: '力气', words: ['记者', '力气'] },
      ] },
    ],
  })),
  rv_s85a_hear1: hall(heard(COACH, hearFour({
    row: FOUR_A, calls: CALLS_A, next: 'rv_s85a_ink1', name: () => COACH, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Thầy huấn luyện viên kể chuyện phòng tập. Nghe rồi tới đúng hình!', 'The coach tells of the hall. Listen, and go to the right picture!'),
    after: V('Bốn câu nghe rõ cả bốn!', 'Four lines, and you caught all four!'),
  }))),
  rv_s85a_ink1: hall(mend({
    who: 'tripitaka', words: ['健身', '健身房', '汗', '力气'], trace: true, hide: true, next: 'rv_s85a_teach2',
    get only() { return { 健: PARTS.健, 房: PARTS.房, 汗: PARTS.汗 }; },
    holes: [
      { hz: '健身', at: 0, caption: V('tập thể hình', 'to work out'), line: '健身' },
      { hz: '健身房', at: 2, caption: V('phòng gym', 'a gym'), line: '健身房' },
      { hz: '汗', at: 0, caption: V('mồ hôi', 'sweat'), line: '汗' },
      { hz: '力气', at: 0, caption: V('sức lực', 'strength'), line: '力气' },
    ],
    say: i => [V('Sổ tập ướt mực! “TẬP THỂ HÌNH”: chữ đầu, 健.', 'The training log is smudged! “TO WORK OUT”: the first character, 健.'), V('“PHÒNG GYM”: chữ cuối, 房.', '“A GYM”: the last character, 房.'), V('“MỒ HÔI”: 汗.', '“SWEAT”: 汗.'), V('“SỨC LỰC”: chữ đầu, 力.', '“STRENGTH”: the first character, 力.')][i],
    after: V('Sổ đọc được rồi. Giờ học ba từ về nghỉ ngơi.', 'The log can be read. Now three words about resting.'),
  })),
  rv_s85a_teach2: hall(teach({
    who: 'tripitaka', next: 'rv_s85a_read',
    list: [
      { ch: '强', word: '强', only: PARTS.强, say: V('弓 cây cung có sẵn. Viết phần bên phải: 强, MẠNH!', '弓, a bow, is there. Write the right side: 强, STRONG!'), does: alone('zrstrong') },
      { ch: '轻', word: '轻松', only: PARTS.轻, say: V('车 cái xe có sẵn. Viết phần bên phải: 轻, nhẹ. 轻 + 松 lỏng: NHẸ NHÕM!', '车, a cart, is there. Write the right side: 轻, light. 轻 + 松, loose: RELAXED!'), does: alone('zreasy') },
      { ch: '放', word: '放松', only: PARTS.放, say: V('方 bên trái có sẵn. Viết 攵 bên phải: 放, buông. 放 + 松: THƯ GIÃN!', '方 is on the left. Write 攵 on the right: 放, to let go. 放 + 松: to RELAX!'), does: alone('zrmusic') },
    ],
    after: V('强 thì giỏi, 轻松 thì nhẹ, còn 放松 là việc phải làm.', '强 is strong, 轻松 is easy, and 放松 is what to do now.'),
  })),
  rv_s85a_read: hall(readTo({
    who: 'sandy', name: V('Giấy dán trên tường', 'Notes on the wall'), label: GO, button: HERE, words: ['强', '轻松', '放松'], row: SPOTS_A, next: 'rv_s85a_hear2',
    say: V('Ba mẩu giấy trên tường phòng tập. Đọc từng mẩu: nó nói về hình nào?', 'Three notes hang on the wall. Read each one: which picture is it about?'),
    after: V('Ba mẩu về đúng chỗ!', 'All three notes are in their places!'),
    notices: [
      { line: 'rv_s85_strong', words: ['强'], need: 'strong', meant: LINE_A.strong, said: V('Đúng: học đâu nhớ đó, giỏi thật! Mẩu tiếp theo.', 'Right: a quick learner indeed! Next note.') },
      { line: 'rv_s85_unwind', words: ['放松'], need: 'unwind', meant: LINE_A.unwind, said: V('Đúng: tai nghe và ghế dài! Còn một mẩu.', 'Right: headphones and a sofa! One left.') },
      { line: 'rv_s85_easy', words: ['轻松'], need: 'easy', meant: LINE_A.easy, said: V('', '') },
    ],
  })),
  rv_s85a_hear2: hall(heard(OPERATOR, hearFour({
    row: SPOTS_A, calls: SPOT_CALLS_A, next: 'rv_s85a_say', name: () => OPERATOR, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Người trực đài đọc mấy tin còn sót lại. Nghe rồi tới đúng hình!', 'The operator reads out the messages that are left. Listen, and go to the right picture!'),
    after: V('Tin nào ra tin nấy!', 'Every message in its place!'),
  }))),
  rv_s85a_say: hall(counted(() => { turnA = 0; }, errands(beside(askA), {
    who: 'wukong', words: ['让', '放松', '一下', '他', '力气', '了', '出', '很', '汗'], whole: true, next: 'rv_s85a_ink2',
    after: V('Thầy đã nghe ra: cần cho anh ấy nghỉ.', 'The coach has it: the athlete needs a rest.'), rounds: ASKS_A,
  }))),
  rv_s85a_ink2: hall(mend({
    who: 'tripitaka', words: ['强', '轻松', '放松', '健身'], hide: true, next: 'rv_s85a_rest',
    get only() { return { 强: PARTS.强, 轻: PARTS.轻, 放: PARTS.放, 健: PARTS.健 }; },
    holes: [
      { hz: '强', at: 0, caption: V('mạnh', 'strong'), line: '强' },
      { hz: '轻松', at: 0, caption: V('nhẹ nhõm', 'relaxed'), line: '轻松' },
      { hz: '放松', at: 0, caption: V('thư giãn', 'to relax'), line: '放松' },
      { hz: '健身', at: 0, caption: V('tập thể hình', 'to work out'), line: '健身' },
    ],
    say: i => [V('Viết lịch nghỉ từ trí nhớ! “MẠNH”: 强.', 'Write the rest chart from memory! “STRONG”: 强.'), V('“NHẸ NHÕM”: chữ đầu, 轻.', '“RELAXED”: the first character, 轻.'), V('“THƯ GIÃN”: chữ đầu, 放.', '“TO RELAX”: the first character, 放.'), V('“TẬP THỂ HÌNH”: chữ đầu, 健.', '“TO WORK OUT”: the first character, 健.')][i],
    after: V('Lịch nghỉ đã sẵn. Giờ ai cần nghỉ thì mời ngồi.', 'The rest chart is ready. Now seat whoever needs it.'),
  })),
  rv_s85a_rest: hall(heard(COACH, filling(SEATS, RESTS, {
    label: V('Nghe rồi mời đúng người ngồi', 'Listen and seat the right one'), words: ['汗', '力气', '轻松'], next: 'rv_s85a_pig', button: V('Mời ngồi', 'Sit down'), slip: 'zrfan',
    say: V('Bốn con rối đứng chờ bên ghế dài. Nghe xem ai cần ngồi, rồi mời đúng con đó!', 'Four puppets wait by the bench. Listen for who is to sit, and seat that one!'),
    oops: V('Bát Giới được phát một cái quạt và phải quạt cho cả phòng. Nghe lại nhé.', 'Pigsy is handed a fan and has to fan the whole hall. Listen again.'), after: V('Ai cần nghỉ đã được nghỉ. Đài vẫn chạy nhờ con rối còn khoẻ!', 'Everyone who needed it rests. The strong one keeps the relay going!'),
  }))),
  rv_s85a_pig: hall(readable(lies({
    words: ['健身', '汗', '力气', '强'], next: 'rv_s85a_end',
    say: V('Bát Giới đòi làm huấn luyện viên. Khớp thì tới 对, không khớp thì tới 不对!', 'Pigsy wants to be the coach. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới tập được ba cái rồi nằm lăn ra. Đúng là người biết nghỉ.', 'Pigsy does three push-ups and lies down. He, at least, knows when to stop.'),
    rounds: [
      { line: lineOf('rv_s85_fit'), honest: true, words: ['健身'], no: V('Chiều muộn, người chạy trong công viên: 健身 nói đúng!', 'At sunset somebody runs in the park: 健身 is true!'), scene: () => show('zrfit', 1.4, .1, .95) },
      { line: lineOf('rv_s85_sweat'), honest: false, words: ['汗'], no: V('Đây là người đang nghe nhạc trên ghế, đâu có mồ hôi!', 'Somebody listens to music on a sofa, without a drop of sweat!'), scene: () => show('zrmusic', 1.4, .1, .95) },
      { line: lineOf('rv_s85_strong'), honest: false, words: ['强'], no: V('Đây là ngôi nhà có tấm biển, đâu có ai học giỏi!', 'That is a house with a sign, and no clever student!'), scene: () => show('zrgym', 1.4, .1, .95) },
      { line: lineOf('rv_s85_power'), honest: true, words: ['力气'], no: V('Đẩy mãi không nổi cái thùng: 没力气 nói đúng!', 'The box will not budge: 没力气 is true!'), scene: () => show('zrheavy', 1.4, .1, .95) },
    ],
  }))),
  rv_s85a_end: hall({
    who: 'wukong', read: true, apart: true, next: 'rv_s85b_intro', watch: () => ROOM, card: () => wonCard(RELAY_A, g),
    enter: () => { show('zrsitter', -2.7, -3.2, .95); show('zrrelay', -.4, -3.4, .9); coach(1.4, -2.6, { r: -.2, mood: 'cheer' }); operator(3, -2.7, { r: -.4, mood: 'cheer' }); place(5, .8); tomorrow(...RELAY_A); sfx.win(); later(.6, () => say(lineOf('rv_s85_rested'))); },
    say: V('休息一下: người trực đài thở phào, anh ấy được ngồi rồi. Nhưng đài vừa im là tín hiệu mất. Nghỉ ở đây hay đi tiếp?', '休息一下: the operator breathes out, and he is sitting at last. But when he stops, so does the signal. Rest here, or go on?'),
  }),
};

// ---- Chapter 85B: The steady hand ------------------------------------------------------------------------------------------------------------
const FOUR_B: Row = {
  effort: one(0, 'zreffort', 'Một cô gái giữa chồng sách cao, có tờ lịch 中文: 下了不少功夫.', 'A girl behind a high pile of books, with 中文 on the wall: 下了不少功夫.', .9),
  look: one(1, 'zrlook', 'Con rối ngẩng lên nhìn mây: 抬头看了看天空.', 'A puppet raises its head to the clouds: 抬头看了看天空.', .9),
  raise: one(2, 'zrraise', 'Một bạn trong lớp giơ cao tay: 请先举手.', 'One in the class holds up a hand: 请先举手.', .9),
  book: one(3, 'zrbook', 'Cục nặng đè trên cuốn sách, gạch chéo: 别把重东西压在书上.', 'A heavy lump on a book, crossed out: 别把重东西压在书上.', .9),
};
const LINE_B = {
  effort: V('她为了学中文下了不少功夫: CÔNG SỨC.', '她为了学中文下了不少功夫: EFFORT.'),
  look: V('他抬头看了看天空: NGẨNG ĐẦU.', '他抬头看了看天空: he LOOKED UP.'),
  raise: V('有问题的同学请先举手: GIƠ TAY.', '有问题的同学请先举手: RAISE your hand.'),
  press: V('别把重东西压在书上: ĐỪNG ĐÈ.', '别把重东西压在书上: don’t PRESS down.'),
  safe: V('爸爸在家让我很有安全感: CẢM GIÁC an toàn.', '爸爸在家让我很有安全感: a SENSE of safety.'),
  habit: V('我们要养成早睡早起的好习惯: TẠO thói quen.', '我们要养成早睡早起的好习惯: FORM a habit.'),
  boost: V('两个公司决定加强合作: TĂNG CƯỜNG.', '两个公司决定加强合作: to STRENGTHEN.'),
};
const CALLS_B: Call[] = [
  { need: 'raise', words: ['举'], short: 'rv_s85_raise', full: 'rv_s85_raise_not', meant: LINE_B.raise },
  { need: 'effort', words: ['功夫'], short: 'rv_s85_effort', full: 'rv_s85_effort_not', meant: LINE_B.effort },
  { need: 'book', words: ['压'], short: 'rv_s85_press', full: 'rv_s85_press_not', meant: LINE_B.press },
  { need: 'look', words: ['抬头'], short: 'rv_s85_look', full: 'rv_s85_look_not', meant: LINE_B.look },
];
const SPOTS_B: Row = {
  safe: one(0, 'zrsafe', 'Bố ở bên con trong ngôi nhà, có tấm khiên: 很有安全感.', 'A father beside a child in a house, and a shield: 很有安全感.', .9),
  habit: one(1, 'zrhabit', 'Nửa đêm ngủ, nửa sáng dậy tập: 早睡早起的好习惯.', 'Asleep by moonlight, up with the sun: 早睡早起的好习惯.', .9),
  spare: spare(2),
  partner: one(3, 'zrpartner', 'Hai nhà bắt tay nhau, mũi tên đi lên: 决定加强合作.', 'Two houses shake hands and an arrow goes up: 决定加强合作.', .9),
};
const SPOT_CALLS_B: Call[] = [
  { need: 'habit', words: ['养成'], short: 'rv_s85_habit', full: 'rv_s85_habit_not', meant: LINE_B.habit },
  { need: 'partner', words: ['加强'], short: 'rv_s85_boost', full: 'rv_s85_boost_not', meant: LINE_B.boost },
  { need: 'safe', words: ['感'], short: 'rv_s85_safe', full: 'rv_s85_safe_not', meant: LINE_B.safe },
];

let turnB = 0;
const askB = (): void => { coach(-3.6, .2, { r: .4, mood: turnB === 0 ? 'wave' : '' }); show((['zrlook', 'zrraise', 'zrhabit'] as const)[turnB] ?? 'zrhabit', 3.6, -.3, .7); };
const doB = acts(coach, () => turnB, ['zrlook', 'zrraise', 'zrhabit']);
const actB = (_: string[], right: boolean): void => { doB(right); if (right) turnB++; };
const ASKS_B: Errand[] = [
  { slots: [['请先', '请鱼'], ['抬头', '睡觉'], ['看看', '吃吃']], want: ['请先', '抬头', '看看'], about: ['请', '抬头', '看'], line: lineOf('rv_s85_ask_look'), does: actB,
    say: V('Vận động viên cúi gằm mặt. Nói: XIN HÃY NGẨNG ĐẦU LÊN NHÌN TRƯỚC ĐÃ.', 'The athlete hangs his head. Say: PLEASE LOOK UP AND SEE FIRST.'), said: V('Đúng! Anh ấy nhìn lên. Giờ tới lá cờ.', 'Right! He looks up. Now the flag.'),
    gag: got => told(got.join(''), `${{ 请先: 'Xin trước đã', 请鱼: 'Xin con cá' }[got[0]]} ${{ 抬头: 'ngẩng đầu', 睡觉: 'ngủ' }[got[1]]} ${{ 看看: 'nhìn', 吃吃: 'ăn thử' }[got[2]]}.`, `${{ 请先: 'Please first', 请鱼: 'Please, fish,' }[got[0]]} ${{ 抬头: 'look up', 睡觉: 'sleep' }[got[1]]} and ${{ 看看: 'see', 吃吃: 'have a bite' }[got[2]]}.`, [
      V('Con cá ngẩng đầu khỏi bể, còn anh ấy vẫn cúi. TRƯỚC là 先.', 'The fish lifts its head out of the bowl, and he still looks down. FIRST is 先.'), V('Anh ấy lăn ra ngủ ngay trên đài, tín hiệu rè rè. NGẨNG ĐẦU là 抬头.', 'He falls asleep on the radio, and the signal crackles. To LOOK UP is 抬头.'), V('Bát Giới nếm thử cái đài. NHÌN là 看.', 'Pigsy takes a taste of the radio. To SEE is 看.')], got, ['请先', '抬头', '看看']) },
  { slots: [['请把手', '请把鞋'], ['举', '洗'], ['起来', '下去']], want: ['请把手', '举', '起来'], about: ['手', '举', '起来'], line: lineOf('rv_s85_ask_hand'), does: actB,
    say: V('Lá cờ nằm trên sàn. Nói: HÃY GIƠ TAY LÊN.', 'The flag lies on the floor. Say: PLEASE RAISE YOUR HAND.'), said: V('Đúng! Tay giơ cao. Còn thói quen mỗi ngày.', 'Right! The hand goes up. Now the daily habit.'),
    gag: got => told(got.join(''), `Hãy ${{ 举: 'giơ', 洗: 'rửa' }[got[1]]} ${{ 请把手: 'tay', 请把鞋: 'giày' }[got[0]]} ${{ 起来: 'lên', 下去: 'xuống' }[got[2]]}.`, `Please ${{ 举: 'hold', 洗: 'wash' }[got[1]]} your ${{ 请把手: 'hand', 请把鞋: 'shoe' }[got[0]]} ${{ 起来: 'up', 下去: 'down' }[got[2]]}.`, [
      V('Chiếc giày bay lên trần nhà. TAY là 手.', 'A shoe sails up to the ceiling. A HAND is 手.'), V('Thầy đi lấy chậu nước và xà phòng. GIƠ là 举.', 'The coach goes for a basin and soap. To RAISE is 举.'), V('Tay chui xuống dưới sàn. LÊN là 起来.', 'The hand goes down through the floor. UP is 起来.')], got, ['请把手', '举', '起来']) },
  { slots: [['我们要', '小狗要'], ['养成', '吃掉'], ['好习惯', '好面包']], want: ['我们要', '养成', '好习惯'], about: ['要', '养成', '习惯'], line: lineOf('rv_s85_ask_habit'), does: actB,
    say: V('Thầy muốn dạy lại cách tập. Nói: CHÚNG TA PHẢI TẠO THÓI QUEN TỐT.', 'The coach wants to teach him again. Say: WE SHOULD FORM GOOD HABITS.'),
    gag: got => told(got.join(''), `${{ 我们要: 'Chúng ta phải', 小狗要: 'Chó con muốn' }[got[0]]} ${{ 养成: 'tạo', 吃掉: 'ăn hết' }[got[1]]} ${{ 好习惯: 'thói quen tốt', 好面包: 'bánh mì ngon' }[got[2]]}.`, `${{ 我们要: 'We should', 小狗要: 'The puppy wants to' }[got[0]]} ${{ 养成: 'form', 吃掉: 'eat up' }[got[1]]} ${{ 好习惯: 'good habits', 好面包: 'good bread' }[got[2]]}.`, [
      V('Chó con đeo băng đầu tập chạy. CHÚNG TA là 我们.', 'The puppy puts on a headband and runs. WE is 我们.'), V('Thói quen mà ăn được thì hết sạch trong một bữa. TẠO là 养成.', 'A habit you can eat is gone in one meal. To FORM is 养成.'), V('Bát Giới xin tạo thói quen ăn bánh mì. THÓI QUEN là 习惯.', 'Pigsy asks to form a bread habit. A HABIT is 习惯.')], got, ['我们要', '养成', '好习惯']) },
];

/** The order of the moves, with one word gone. */
const MOVES: Scene[] = [
  { strip: 'zrseqhead', start: '他慢慢地□看天。', want: '抬头', signs: ['举', '抬头', '压'], line: 'rv_s85_seq_head', words: ['抬头'], about: V('Con rối nhìn lên: mũi tên đi lên bên đầu.', 'The puppet looks up: an arrow beside its head points up.'), said: V('Đúng: ngẩng đầu trước. Bước tiếp theo.', 'Right: the head first. Next move.'),
    oops: { 举: ['zrraise', V('举 là giơ một thứ gì lên bằng tay. Đầu thì 抬!', '举 is to hold something up with a hand. For the head it is 抬!')], 压: ['zrbook', V('压 là đè xuống. Đầu đang ngước lên cơ mà!', '压 is to press down. His head is going up!')] } },
  { strip: 'zrseqhand', start: '请□起小旗。', want: '举', signs: ['举', '压', '抬头'], line: 'rv_s85_seq_hand', words: ['举'], about: V('Tay con rối đưa cao lá cờ đỏ.', 'The puppet’s hand holds a red flag high.'), said: V('Đúng: giơ cờ. Còn hai bước.', 'Right: up with the flag. Two moves left.'),
    oops: { 压: ['zrbook', V('压 là đè xuống: lá cờ sẽ bị đè bẹp dí mất thôi.', '压 is to press down, and the flag would be flattened.')], 抬头: ['zrlook', V('抬头 là ngẩng ĐẦU. Lá cờ đâu phải cái đầu!', '抬头 is to raise your HEAD. A flag is no head!')] } },
  { strip: 'zrseqpad', start: '用手□住这张纸。', want: '压', signs: ['抬头', '养成', '压'], line: 'rv_s85_seq_pad', words: ['压'], about: V('Bàn tay ấn xuống cái đệm, mũi tên chỉ xuống.', 'A hand presses down on the pad, and the arrow points down.'), said: V('Đúng: ấn xuống. Bước cuối.', 'Right: press down. Last one.'),
    oops: { 抬头: ['zrlook', V('抬头 là ngẩng đầu, không làm được bằng tay!', '抬头 is to lift the head, and a hand cannot do it!')], 养成: ['zrhabit', V('养成 đi với thói quen, không đi với tờ giấy.', '养成 goes with a habit, not with a sheet of paper.')] } },
  { strip: 'zrseqhabit', start: '每天练一点，慢慢□好习惯。', want: '养成', signs: ['养成', '抬头', '压'], line: 'rv_s85_seq_habit', words: ['养成'], about: V('Bảy ngày, ngày nào cũng đánh dấu.', 'Seven days, and every one of them ticked.'), said: V('', ''),
    oops: { 抬头: ['zrlook', V('Thói quen không ngẩng đầu lên được. Nó được 养成!', 'A habit cannot raise its head. It is 养成!')], 压: ['zrbook', V('压 thói quen thì nó bẹp mất. Phải 养成!', 'Press a habit and it goes flat. It has to be 养成!')] } },
];

/** Three training plans. One of them makes a habit: the same little every day. It asks for no word, so it counts for none. */
const PLANS = [['burst', -2.8], ['day', 0], ['month', 2.8]] as const;
const steady: Step = {
  who: 'villager', name: () => COACH, label: V('Cách nào tạo thói quen tốt?', 'Which way makes a good habit?'), next: 'rv_s85b_pig', apart: true, watch: () => FOUR,
  get line() { return lineOf('rv_s85_steady'); },
  say: V('Ba kế hoạch tập: mỗi ngày mười phút, một ngày bảy tiếng, hay một lần một tháng. Thầy bảo: kiên trì, đừng dồn hết vào một lần!', 'Three plans: ten minutes every day, seven hours in one day, or once a month. The coach says: keep it steady, not all at once!'),
  after: V('Mỗi ngày một ít: tín hiệu ổn định hẳn!', 'A little every day, and the signal holds steady!'),
  enter: () => { clearCloth(); clearProps(); for (const [k, x] of PLANS) show(`zrplan${k}`, x, -.7, .92); place(2.8, 4.8); },
  go: (): Target[] => PLANS.map(([k, x]): Target => ({ x, z: 1.1, reach: 1.3, y: 3.4, id: k, button: V('Chọn kế hoạch này', 'Choose this plan'), ...k === 'day'
    ? { act: () => { clearCloth(); show('zrplanday', 0, -1.9, 1.1); coach(-3.4, -1.3, { r: .4, mood: 'cheer' }); operator(3.4, -1.3, { r: -.4, mood: 'cheer' }); burst(0, 2, -1.2, 34, GOLD); solved(lineOf('rv_s85_steady')); } }
    : { no: k === 'burst' ? V('Bảy tiếng một ngày rồi nghỉ cả tuần: anh ấy kiệt sức, và đài tắt ngấm. Đó là một lần cố hết sức, không phải thói quen.', 'Seven hours in one day, then a week off: he collapses, and the radio dies. That is one great effort, not a habit.') : V('Một tháng một lần thì chẳng kịp thành thói quen. Thử kế hoạch tập đều hơn.', 'Once a month never becomes a habit. Try a plan that comes round more often.') } })),
};

const TWO: Record<string, Step> = {
  rv_s85b_intro: hall(halves(tell({
    who: 'villager', name: () => COACH, line: () => 'rv_s85_steps', next: 'rv_s85b_teach1', watch: ROOM,
    enter: () => { fresh(); show('zrrelay', -2.5, -3.2, 1); show('zrathlete', -.3, -2.6, 1.05); coach(1.6, -2.6, { r: -.3, mood: 'wave' }); operator(3, -2.7, { r: -.5 }); place(5, .7); },
    text: () => V('Muốn đài chạy đều, con rối phải làm đúng thứ tự: ngẩng đầu, giơ cờ, ấn nút. Một lần cố quá sức chỉ làm nó gãy.', 'To keep the relay steady, the puppet must move in order: lift its head, raise the flag, press the pad. One great effort only breaks it.'),
  }))),
  rv_s85b_teach1: hall(teach({
    who: 'sandy', next: 'rv_s85b_signs',
    list: [
      { ch: '功', word: '功夫', only: PARTS.功, say: V('工 việc có sẵn. Viết 力 sức: 功. 功 + 夫: CÔNG PHU, công sức!', '工, work, is there. Write 力, strength: 功. 功 + 夫: EFFORT and skill!'), does: alone('zreffort') },
      { ch: '抬', word: '抬头', only: PARTS.抬, say: V('扌 bàn tay có sẵn. Viết 台 bên phải: 抬, nâng. 抬 + 头 đầu: NGẨNG ĐẦU!', '扌, a hand, is there. Write 台 on the right: 抬, to lift. 抬 + 头, the head: to LOOK UP!'), does: alone('zrlook') },
      { ch: '举', word: '举', only: PARTS.举, say: V('Phần trên có sẵn, viết nốt phần chân: 举, GIƠ CAO!', 'The top is there; write the foot of it: 举, to RAISE!'), does: alone('zrraise') },
      { ch: '压', word: '压', only: PARTS.压, say: V('厂 mái hiên có sẵn. Viết 土 đất dưới mái: 压, đè. ĐÈ XUỐNG!', '厂, a cliff, is there. Write 土, earth, under it: 压, to PRESS DOWN!'), does: alone('zrbook') },
    ],
    after: V('抬头, 举, 压: ba động tác, và cả ba cần 功夫.', '抬头, 举, 压: three moves, and all of them take 功夫.'),
  })),
  rv_s85b_signs: hall(impostor({
    who: 'sandy', words: ['功夫', '抬头', '举', '压', '转发', '密码', '信息'], next: 'rv_s85b_hear1',
    say: V('Nhãn các động tác bị lẫn, mỗi lượt sai một cái. Cái nào?', 'The labels of the moves are muddled, and each time one is wrong. Which one?'),
    after: V('Động tác nào ra động tác nấy!', 'Every move has its own name!'),
    rounds: [
      { said: V('Đúng! Giơ cao tay là 举. Thêm lượt nữa.', 'Right! A hand held high is 举. Once more.'), stands: [
        { hz: '功夫', under: thing('zreffort', .9), no: V('Miệt mài bên chồng sách: 功夫 đúng rồi.', 'Hard at the books: 功夫 is right.'), words: ['功夫'] },
        { hz: '密码', under: thing('zrraise', .9), lies: true, truth: '举', words: ['密码', '举'] },
        { hz: '抬头', under: thing('zrlook', .9), no: V('Ngước nhìn mây: 抬头 đúng rồi.', 'Looking up at the clouds: 抬头 is right.'), words: ['抬头'] },
      ] },
      { said: V('Đúng! Đè xuống cuốn sách là 压. Lượt cuối.', 'Right! Weight on the book is 压. Last one.'), stands: [
        { hz: '转发', under: thing('zrbook', .9), lies: true, truth: '压', words: ['转发', '压'] },
        { hz: '举', under: thing('zrraise', .9), no: V('Tay giơ lên: 举 đúng rồi.', 'A raised hand: 举 is right.'), words: ['举'] },
        { hz: '功夫', under: thing('zreffort', .9), no: V('Học hành chăm chỉ: 功夫 đúng rồi.', 'Studying hard: 功夫 is right.'), words: ['功夫'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '压', under: thing('zrbook', .9), no: V('Cục nặng trên sách: 压 đúng rồi.', 'A weight on a book: 压 is right.'), words: ['压'] },
        { hz: '抬头', under: thing('zrlook', .9), no: V('Đầu ngước lên: 抬头 đúng rồi.', 'The head goes up: 抬头 is right.'), words: ['抬头'] },
        { hz: '信息', under: thing('zreffort', .9), lies: true, truth: '功夫', words: ['信息', '功夫'] },
      ] },
    ],
  })),
  rv_s85b_hear1: hall(heard(OPERATOR, hearFour({
    row: FOUR_B, calls: CALLS_B, next: 'rv_s85b_ink1', name: () => OPERATOR, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Người trực đài đọc từng động tác. Nghe rồi tới đúng hình!', 'The operator calls out each move. Listen, and go to the right picture!'),
    after: V('Con rối làm đúng từng động tác!', 'The puppet makes each move as called!'),
  }))),
  rv_s85b_ink1: hall(mend({
    who: 'tripitaka', words: ['功夫', '抬头', '举', '压'], trace: true, hide: true, next: 'rv_s85b_teach2',
    get only() { return { 功: PARTS.功, 抬: PARTS.抬, 举: PARTS.举, 压: PARTS.压 }; },
    holes: [
      { hz: '功夫', at: 0, caption: V('công phu', 'effort'), line: '功夫' },
      { hz: '抬头', at: 0, caption: V('ngẩng đầu', 'to look up'), line: '抬头' },
      { hz: '举', at: 0, caption: V('giơ', 'to raise'), line: '举' },
      { hz: '压', at: 0, caption: V('đè, ấn', 'to press'), line: '压' },
    ],
    say: i => [V('Bảng động tác bị mờ! “CÔNG PHU”: chữ đầu, 功.', 'The chart of moves has faded! “EFFORT”: the first character, 功.'), V('“NGẨNG ĐẦU”: chữ đầu, 抬.', '“TO LOOK UP”: the first character, 抬.'), V('“GIƠ”: 举.', '“TO RAISE”: 举.'), V('“ĐÈ, ẤN”: 压.', '“TO PRESS”: 压.')][i],
    after: V('Bảng rõ rồi. Giờ học cách giữ đều.', 'The chart is clear. Now, how to keep it steady.'),
  })),
  rv_s85b_teach2: hall(teach({
    who: 'tripitaka', next: 'rv_s85b_read',
    list: [
      { ch: '感', word: '感', only: PARTS.感, say: V('Phần trên có sẵn. Viết 心 trái tim ở dưới: 感, CẢM GIÁC!', 'The top is there. Write 心, a heart, below: 感, a FEELING!'), does: alone('zrsafe') },
      { ch: '养', word: '养成', only: PARTS.养, say: V('羊 cừu ở trên có sẵn. Viết phần chân: 养, nuôi. 养 + 成 thành: TẠO thói quen!', '羊, a sheep, is above. Write the foot: 养, to raise. 养 + 成, to become: to FORM a habit!'), does: alone('zrhabit') },
      { ch: '加', word: '加强', only: PARTS.加, say: V('力 sức ở bên trái có sẵn. Viết 口 miệng: 加, thêm. 加 + 强: TĂNG CƯỜNG!', '力, force, is on the left. Write 口: 加, to add. 加 + 强: to STRENGTHEN!'), does: alone('zrpartner') },
    ],
    after: V('安全感, 养成习惯, 加强: từ mềm mà chắc.', '安全感, 养成 a habit, 加强: gentle words that hold firm.'),
  })),
  rv_s85b_read: hall(readTo({
    who: 'sandy', name: V('Giấy của thầy', 'The coach’s notes'), label: GO, button: HERE, words: ['感', '养成', '加强'], row: SPOTS_B, next: 'rv_s85b_hear2',
    say: V('Thầy để lại ba mẩu giấy. Đọc từng mẩu: nó nói về hình nào?', 'The coach left three notes. Read each one: which picture is it about?'),
    after: V('Ba mẩu về đúng chỗ!', 'All three notes are in their places!'),
    notices: [
      { line: 'rv_s85_habit', words: ['养成'], need: 'habit', meant: LINE_B.habit, said: V('Đúng: trăng lên thì ngủ, mặt trời lên thì dậy! Mẩu tiếp theo.', 'Right: asleep with the moon, up with the sun! Next note.') },
      { line: 'rv_s85_safe', words: ['感'], need: 'safe', meant: LINE_B.safe, said: V('Đúng: có bố ở nhà thì yên lòng! Còn một mẩu.', 'Right: with Dad at home, you feel safe! One left.') },
      { line: 'rv_s85_boost', words: ['加强'], need: 'partner', meant: LINE_B.boost, said: V('', '') },
    ],
  })),
  rv_s85b_hear2: hall(heard(COACH, hearFour({
    row: SPOTS_B, calls: SPOT_CALLS_B, next: 'rv_s85b_say', name: () => COACH, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Thầy nhắc lại những điều đã viết. Nghe rồi tới đúng hình!', 'The coach says what he wrote. Listen, and go to the right picture!'),
    after: V('Nghe qua là nhớ!', 'Heard once, and kept!'),
  }))),
  rv_s85b_say: hall(counted(() => { turnB = 0; }, errands(beside(askB), {
    who: 'wukong', words: ['请', '抬头', '看', '手', '举', '起来', '要', '养成', '习惯'], whole: true, next: 'rv_s85b_ink2',
    after: V('Đầu ngẩng, tay giơ, thói quen đã hẹn.', 'Head up, hand raised, and a habit agreed.'), rounds: ASKS_B,
  }))),
  rv_s85b_ink2: hall(mend({
    who: 'tripitaka', words: ['感', '养成', '加强', '抬头'], hide: true, next: 'rv_s85b_moves',
    get only() { return { 感: PARTS.感, 养: PARTS.养, 加: PARTS.加, 抬: PARTS.抬 }; },
    holes: [
      { hz: '感', at: 0, caption: V('cảm giác', 'a feeling'), line: '感' },
      { hz: '养成', at: 0, caption: V('tạo (thói quen)', 'to form'), line: '养成' },
      { hz: '加强', at: 0, caption: V('tăng cường', 'to strengthen'), line: '加强' },
      { hz: '抬头', at: 0, caption: V('ngẩng đầu', 'to look up'), line: '抬头' },
    ],
    say: i => [V('Viết sổ rèn luyện từ trí nhớ! “CẢM GIÁC”: 感.', 'Write the practice book from memory! “A FEELING”: 感.'), V('“TẠO thói quen”: chữ đầu, 养.', '“TO FORM”: the first character, 养.'), V('“TĂNG CƯỜNG”: chữ đầu, 加.', '“TO STRENGTHEN”: the first character, 加.'), V('“NGẨNG ĐẦU”: chữ đầu, 抬.', '“TO LOOK UP”: the first character, 抬.')][i],
    after: V('Sổ đã đủ. Giờ xếp thứ tự các bước.', 'The book is complete. Now set the moves in order.'),
  })),
  rv_s85b_moves: hall(finishing(MOVES, {
    who: 'sandy', name: () => V('Thứ tự các động tác', 'The order of the moves'), label: V('Chữ nào còn thiếu?', 'Which word is missing?'), words: ['抬头', '举', '压', '养成'], next: 'rv_s85b_plan', ask: V('Chọn chữ còn thiếu!', 'Choose the missing word!'), size: .95, from: .45,
    after: V('Đủ bốn bước. Còn một việc: tập thế nào cho bền?', 'All four moves. One thing more: how to keep it up?'),
  })),
  rv_s85b_plan: hall(steady),
  rv_s85b_pig: hall(readable(lies({
    words: ['功夫', '抬头', '举', '压'], next: 'rv_s85b_end',
    say: V('Bát Giới đóng vai thầy dạy rối. Khớp thì tới 对, không khớp thì tới 不对!', 'Pigsy plays the puppet teacher. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới tự giơ tay xin nghỉ. Lần này là câu đúng nhất của bạn ấy.', 'Pigsy raises his hand and asks to be excused. It is the truest thing he says.'),
    rounds: [
      { line: lineOf('rv_s85_look'), honest: false, words: ['抬头'], no: V('Đây là bạn đang giơ tay trong lớp, đâu có nhìn trời!', 'That is a hand raised in class, with nobody looking at the sky!'), scene: () => show('zrraise', 1.4, .1, .95) },
      { line: lineOf('rv_s85_effort'), honest: true, words: ['功夫'], no: V('Cô gái giữa chồng sách: 下功夫 nói đúng!', 'A girl behind a pile of books: 下功夫 is true!'), scene: () => show('zreffort', 1.4, .1, .95) },
      { line: lineOf('rv_s85_raise'), honest: true, words: ['举'], no: V('Bạn trong lớp giơ cao tay: 请先举手 nói đúng!', 'A hand held up in class: 请先举手 is true!'), scene: () => show('zrraise', 1.4, .1, .95) },
      { line: lineOf('rv_s85_press'), honest: false, words: ['压'], no: V('Đây là nhà có bố ở bên, đâu có sách bị đè!', 'That is a home with Dad, and no book under a weight!'), scene: () => show('zrsafe', 1.4, .1, .95) },
    ],
  }))),
  rv_s85b_end: hall({
    who: 'wukong', read: true, apart: true, next: 'rv_s85c_intro', watch: () => ROOM, card: () => wonCard(RELAY_B, g),
    enter: () => { show('zrathlete', -2.6, -3.1, 1.05); show('zrrelay', -.4, -3.4, .9); coach(1.4, -2.6, { r: -.2, mood: 'cheer' }); operator(3, -2.7, { r: -.4, mood: 'cheer' }); place(5, .8); tomorrow(...RELAY_B); sfx.win(); later(.6, () => say(lineOf('rv_s85_signal'))); },
    say: V('信号很清楚: tín hiệu chạy đều. Nhưng sổ của thầy ghi những lần đài ngừng. Nghỉ ở đây hay đi tiếp?', '信号很清楚: the signal runs steady. But the coach’s diary notes the times it stopped. Rest here, or go on?'),
  }),
};

// ---- Chapter 85C: How often ------------------------------------------------------------------------------------------------------------------
const FOUR_C: Row = {
  early: one(0, 'zrearly', 'Dậy sớm, mặt mày khoẻ khoắn: 早睡早起有很多好处.', 'Up early, and glowing with health: 早睡早起有很多好处.', .9),
  late: one(1, 'zrlate', 'Hai giờ sáng còn ôm điện thoại, mắt thâm: 熬夜有很多坏处.', 'Still on the phone at two, with dark eyes: 熬夜有很多坏处.', .9),
  cat: one(2, 'zrcat', 'Con mèo cuộn tròn ngủ: 小猫很懒.', 'A kitten curled up asleep: 小猫很懒.', .9),
  spare: spare(3),
};
const LINE_C = {
  good: V('早睡早起对身体有很多好处: LỢI ÍCH.', '早睡早起对身体有很多好处: a BENEFIT.'),
  bad: V('每天熬夜对身体健康有很多坏处: TÁC HẠI.', '每天熬夜对身体健康有很多坏处: HARM.'),
  lazy: V('小猫很懒: con mèo LƯỜI.', '小猫很懒: the kitten is LAZY.'),
  keep: V('他老是忘记回消息: CỨ HAY quên.', '他老是忘记回消息: he ALWAYS forgets.'),
  odd: V('我偶尔去爬山: THỈNH THOẢNG.', '我偶尔去爬山: NOW AND THEN.'),
  often: V('周末这里往往很多人: THƯỜNG HAY.', '周末这里往往很多人: it is OFTEN so.'),
};
const CALLS_C: Call[] = [
  { need: 'late', words: ['坏处'], short: 'rv_s85_bad', full: 'rv_s85_bad_not', meant: LINE_C.bad },
  { need: 'cat', words: ['懒'], short: 'rv_s85_lazy', full: 'rv_s85_lazy_not', meant: LINE_C.lazy },
  { need: 'early', words: ['好处'], short: 'rv_s85_good', full: 'rv_s85_good_not', meant: LINE_C.good },
];
const SPOTS_C: Row = {
  forget: one(0, 'zrforget', 'Ba tin nhắn chưa đọc chồng lên, người bận tối mắt: 老是忘记回消息.', 'Three unread messages pile up beside a busy man: 老是忘记回消息.', .9),
  hike: one(1, 'zrhike', 'Một chấm đỏ giữa bảy ngày và một chuyến leo núi: 偶尔去爬山.', 'One red day in seven, and a climb: 偶尔去爬山.', .9),
  busy: one(2, 'zrbusy', 'Tờ lịch cuối tuần và một đám đông: 周末往往很多人.', 'A weekend calendar and a crowd: 周末往往很多人.', .9),
  spare: spare(3),
};
const SPOT_CALLS_C: Call[] = [
  { need: 'hike', words: ['偶尔'], short: 'rv_s85_odd', full: 'rv_s85_odd_not', meant: LINE_C.odd },
  { need: 'busy', words: ['往往'], short: 'rv_s85_often', full: 'rv_s85_often_not', meant: LINE_C.often },
  { need: 'forget', words: ['老是'], short: 'rv_s85_keep', full: 'rv_s85_keep_not', meant: LINE_C.keep },
];

let turnC = 0;
const askC = (): void => { operator(-3.6, .2, { r: .4, mood: turnC === 0 ? 'wave' : '' }); show((['zrearly', 'zrbusy', 'zrbusy'] as const)[turnC] ?? 'zrbusy', 3.6, -.3, .7); };
const doC = acts(operator, () => turnC, ['zrearly', 'zrbusy', 'zrbusy']);
const actC = (_: string[], right: boolean): void => { doC(right); if (right) turnC++; };
const ASKS_C: Errand[] = [
  { slots: [['早睡早起', '天天熬夜'], ['有很多', '有一个'], ['好处', '坏处']], want: ['早睡早起', '有很多', '好处'], about: ['早', '有', '好处'], line: lineOf('rv_s85_ask_good'), does: actC,
    say: V('Thầy hỏi vì sao phải ngủ sớm. Nói: NGỦ SỚM DẬY SỚM CÓ RẤT NHIỀU LỢI ÍCH.', 'The coach asks why to go to bed early. Say: GOING TO BED EARLY AND GETTING UP EARLY HAS MANY BENEFITS.'), said: V('Đúng! Giờ kể về cái máy.', 'Right! Now about the machine.'),
    gag: got => told(got.join(''), `${{ 早睡早起: 'Ngủ sớm dậy sớm', 天天熬夜: 'Ngày nào cũng thức khuya' }[got[0]]} ${{ 有很多: 'có rất nhiều', 有一个: 'có một' }[got[1]]} ${{ 好处: 'lợi ích', 坏处: 'tác hại' }[got[2]]}.`, `${{ 早睡早起: 'Early to bed and early to rise', 天天熬夜: 'Staying up every night' }[got[0]]} ${{ 有很多: 'has many', 有一个: 'has one' }[got[1]]} ${{ 好处: 'benefit', 坏处: 'harm' }[got[2]]}.`, [
      V('Đèn phòng tập sáng suốt đêm, anh rối ngáp liên hồi. NGỦ SỚM là 早睡早起.', 'The hall lamps burn all night, and the puppet yawns and yawns. EARLY TO BED is 早睡早起.'), V('Thầy đếm được đúng một, rồi thôi. RẤT NHIỀU là 很多.', 'The coach counts exactly one, and stops. MANY is 很多.'), V('Thầy nhăn mặt: nói lợi ích mà lại kể tác hại. LỢI ÍCH là 好处.', 'The coach frowns: you were asked for the good, not the harm. The BENEFIT is 好处.')], got, ['早睡早起', '有很多', '好处']) },
  { slots: [['这台机器', '这个面包'], ['偶尔', '喜欢'], ['停一下', '唱一下']], want: ['这台机器', '偶尔', '停一下'], about: ['这', '偶尔', '停'], line: lineOf('rv_s85_ask_stop'), does: actC,
    say: V('Sổ cho thấy máy chỉ thỉnh thoảng ngừng. Nói: CÁI MÁY NÀY THỈNH THOẢNG NGỪNG MỘT CHÚT.', 'The diary shows that the machine stops only now and then. Say: THIS MACHINE STOPS FOR A MOMENT NOW AND THEN.'), said: V('Đúng! Giờ nói về cuối tuần.', 'Right! Now about weekends.'),
    gag: got => told(got.join(''), `${{ 这台机器: 'Cái máy này', 这个面包: 'Ổ bánh này' }[got[0]]} ${{ 偶尔: 'thỉnh thoảng', 喜欢: 'thích' }[got[1]]} ${{ 停一下: 'ngừng một chút', 唱一下: 'hát một đoạn' }[got[2]]}.`, `This ${{ 这台机器: 'machine', 这个面包: 'loaf' }[got[0]]} ${{ 偶尔: 'now and then', 喜欢: 'likes to' }[got[1]]} ${{ 停一下: 'stops a moment', 唱一下: 'sings a bit' }[got[2]]}.`, [
      V('Ổ bánh mì cũng ngừng thở, nhưng nó có thở bao giờ đâu. CÁI MÁY là 机器.', 'The loaf stops breathing, but it never breathed. A MACHINE is 机器.'), V('Cái máy thổ lộ rằng nó thích mưa. THỈNH THOẢNG là 偶尔.', 'The machine confesses that it likes the rain. NOW AND THEN is 偶尔.'), V('Máy hát ầm ĩ, cả làng bịt tai. NGỪNG là 停.', 'The machine bursts into song, and the village covers its ears. To STOP is 停.')], got, ['这台机器', '偶尔', '停一下']) },
  { slots: [['周末', '鸡蛋'], ['往往有', '只有'], ['很多人', '很多鱼']], want: ['周末', '往往有', '很多人'], about: ['周末', '往往', '人'], line: lineOf('rv_s85_ask_week'), does: actC,
    say: V('Phòng tập đông vào cuối tuần. Nói: CUỐI TUẦN THƯỜNG CÓ RẤT NHIỀU NGƯỜI.', 'The hall is busy at weekends. Say: AT WEEKENDS THERE ARE OFTEN MANY PEOPLE.'),
    gag: got => told(got.join(''), `${{ 周末: 'Cuối tuần', 鸡蛋: 'Quả trứng' }[got[0]]} ${{ 往往有: 'thường có', 只有: 'chỉ có' }[got[1]]} ${{ 很多人: 'rất nhiều người', 很多鱼: 'rất nhiều cá' }[got[2]]}.`, `${{ 周末: 'At weekends', 鸡蛋: 'The egg' }[got[0]]} ${{ 往往有: 'there are often', 只有: 'there are only' }[got[1]]} ${{ 很多人: 'many people', 很多鱼: 'many fish' }[got[2]]}.`, [
      V('Quả trứng mở cửa phòng tập, chẳng ai tới. CUỐI TUẦN là 周末.', 'The egg opens the hall, and nobody comes. THE WEEKEND is 周末.'), V('“Chỉ” thì nghe như ít lắm. THƯỜNG HAY là 往往.', '“Only” sounds like very few. OFTEN is 往往.'), V('Cá lót ngót trên sàn tập. NGƯỜI là 人.', 'Fish flop about on the training floor. PEOPLE is 人.')], got, ['周末', '往往有', '很多人']) },
];

type Side = 'good' | 'bad' | 'lazy' | 'clock';
const SIDES: Spot<Side>[] = [
  { k: 'bad', x: -4.2, open: 'zrqwbad', full: 'zrlwbad', is: V('Vận động viên giấy mệt lử, gạch chéo.', 'The paper athlete, worn out, and crossed out.') },
  { k: 'lazy', x: -1.4, open: 'zrqwlazy', full: 'zrlwlazy', is: V('Con rối nằm ngủ trên ghế dài.', 'A puppet asleep on the bench.') },
  { k: 'good', x: 1.4, open: 'zrqwgood', full: 'zrlwgood', is: V('Thư từ tới tay mọi người.', 'The letters reach everybody.') },
  { k: 'clock', x: 4.2, open: 'zrqwclock', full: 'zrlwclock', is: V('Cái đồng hồ.', 'A clock.') },
];
const WEIGHED: Told<Side>[] = [
  { need: 'good', key: 'rv_s85_weigh_good', words: ['好处'], meant: V('让机器开着的好处: cái LỢI khi để máy chạy.', '让机器开着的好处: the GOOD of leaving it on.'), said: V('Đúng: bản tin tới được mọi nhà! Còn hai câu.', 'Right: the reports reach every home! Two left.') },
  { need: 'bad', key: 'rv_s85_weigh_bad', words: ['坏处'], meant: V('让机器开着的坏处: cái HẠI khi để máy chạy.', '让机器开着的坏处: the HARM of leaving it on.'), said: V('Đúng: anh ấy kiệt sức! Còn một.', 'Right: it wears him out! One left.') },
  { need: 'lazy', key: 'rv_s85_weigh_lazy', words: ['懒'], meant: V('很懒的人: kẻ LƯỜI.', '很懒的人: the LAZY one.'), said: V('', '') },
];

const WEEKS: Scene[] = [
  { strip: 'zrseqweekend', start: '周末机器□停一会儿。', want: '往往', signs: ['偶尔', '往往', '从不'], line: 'rv_s85_seq_weekend', words: ['往往', '偶尔'], about: V('Sổ hai tuần: cả bốn ngày cuối tuần đều có một lần ngừng.', 'Two weeks of the diary: all four weekend days have a pause.'), said: V('Đúng: cuối tuần nào cũng vậy, đó là thói quen. Giờ xem ngày thường.', 'Right: every weekend, so it is a habit. Now the working days.'),
    oops: { 偶尔: ['zrhike', V('偶尔 là thỉnh thoảng mới một lần. Ở đây cuối tuần nào cũng ngừng!', '偶尔 is now and then. Here it stops every weekend!')], 从不: ['zrforget', V('从不 là không bao giờ. Sổ đánh dấu cả bốn ngày cuối tuần kia mà!', '从不 is never. The diary marks all four weekend days!')] } },
  { strip: 'zrseqweekday', start: '工作日机器□停一下。', want: '偶尔', signs: ['偶尔', '老是', '往往'], line: 'rv_s85_seq_weekday', words: ['偶尔', '老是', '往往'], about: V('Trong mười ngày đi làm, chỉ một ngày thứ Tư có dấu.', 'Of ten working days, only one Wednesday is marked.'), said: V('', ''),
    oops: { 老是: ['zrforget', V('老是 là cứ luôn luôn. Một ngày thì chưa thành thói quen!', '老是 is all the time. One day does not make a habit!')], 往往: ['zrbusy', V('往往 là thường hay như thế. Chỉ một ngày, sao gọi là thường?', '往往 means it is often so. One day is not often!')] } },
];

/** The one day with no signal at all. A short pause is not it. It asks for no word, so it counts for none. */
const DAYS = [3, 17, 12] as const;
const gapDay: Step = {
  who: 'villager', name: () => OPERATOR, label: V('Ngày nào không có tín hiệu trở lại?', 'On which day did no signal come back?'), next: 'rv_s85c_pig', apart: true, watch: () => FOUR,
  get line() { return lineOf('rv_s85_gap'); },
  say: V('Mỗi trang sổ có tám ô: xanh là có tín hiệu, gạch chéo là im. Tìm ngày tín hiệu không trở lại. Ngừng một lát rồi có lại thì không tính!', 'Each page has eight boxes: green has a signal, a cross is silent. Find the day the signal never came back. A short pause that ends does not count!'),
  after: V('Đã ghi được ngày đứt sóng!', 'The day of the gap is dated!'),
  enter: () => { clearCloth(); clearProps(); DAYS.forEach((n, i) => show(`zrday${n}`, (i - 1) * 2.8, -.7, .92)); place(2.8, 4.8); },
  go: (): Target[] => DAYS.map((n, i): Target => ({ x: (i - 1) * 2.8, z: 1.1, reach: 1.3, y: 3.4, id: String(n), button: V('Chọn trang này', 'Choose this page'), ...n === 12
    ? { act: () => { clearCloth(); show('zrday12', 0, -1.9, 1.1); operator(-3.4, -1.3, { r: .4, mood: 'cheer' }); coach(3.4, -1.3, { r: -.4, mood: 'cheer' }); burst(0, 2, -1.2, 34, GOLD); solved(lineOf('rv_s85_gap')); } }
    : { no: V(`Ngày ${n} tháng 5 có một ô gạch chéo, rồi lại xanh. Đó là một lần ngừng thôi, tín hiệu đã trở lại.`, `On the ${n}th of May one box is crossed, and then green again. It was only a pause, and the signal came back.`) } })),
};

const THREE: Record<string, Step> = {
  rv_s85c_intro: hall(halves(tell({
    who: 'villager', name: () => COACH, line: () => 'rv_s85_diary', next: 'rv_s85c_teach1', watch: ROOM,
    enter: () => { fresh(); show('zrrelay', -2.5, -3.2, 1); show('zrathlete', -.3, -2.6, 1.05); coach(1.6, -2.6, { r: -.3, mood: 'wave' }); operator(3, -2.7, { r: -.5 }); place(5, .7); },
    text: () => V('Sổ của thầy ghi mỗi lần đài ngừng. Đừng vội kết luận từ một ngày!', 'The coach’s diary notes each stop. Don’t judge by one day!'),
  }))),
  rv_s85c_teach1: hall(teach({
    who: 'sandy', next: 'rv_s85c_signs',
    list: [
      { ch: '处', word: '好处', only: PARTS.处, say: V('夂 bước chân có sẵn. Viết 卜 bên phải: 处, chỗ. 好 tốt + 处: LỢI ÍCH!', '夂, a step, is there. Write 卜 on the right: 处, a place. 好, good, + 处: a BENEFIT!'), does: alone('zrearly') },
      { ch: '坏', word: '坏处', only: PARTS.坏, say: V('土 đất có sẵn. Viết 不 không: 坏, hỏng. 坏 + 处: TÁC HẠI!', '土, earth, is there. Write 不, not: 坏, broken. 坏 + 处: HARM!'), does: alone('zrlate') },
      { ch: '懒', word: '懒', only: PARTS.懒, say: V('赖 bên phải có sẵn. Viết 忄 tấm lòng bên trái: 懒, LƯỜI!', '赖 is on the right. Write 忄, the heart, on the left: 懒, LAZY!'), does: alone('zrcat') },
    ],
    after: V('好处, 坏处: cân hai bên. Đừng để cái 懒 quyết định!', '好处 and 坏处: weigh both sides. Don’t let the 懒 decide!'),
  })),
  rv_s85c_signs: hall(impostor({
    who: 'sandy', words: ['好处', '坏处', '懒', '线上', '线下', '网购'], next: 'rv_s85c_hear1',
    say: V('Nhãn trong sổ bị lộn, mỗi lượt sai một cái. Cái nào?', 'The labels in the diary are swapped, and each time one is wrong. Which one?'),
    after: V('Sổ gọn rồi. Giờ nghe nhé!', 'The diary is tidy. Now listen!'),
    rounds: [
      { said: V('Đúng! Con mèo cuộn ngủ suốt ngày là 懒. Thêm lượt nữa.', 'Right! A kitten that sleeps all day is 懒. Once more.'), stands: [
        { hz: '好处', under: thing('zrearly', .9), no: V('Dậy sớm mà khoẻ: 好处 đúng rồi.', 'Up early and healthy: 好处 is right.'), words: ['好处'] },
        { hz: '网购', under: thing('zrcat', .9), lies: true, truth: '懒', words: ['网购', '懒'] },
        { hz: '坏处', under: thing('zrlate', .9), no: V('Mắt thâm vì thức khuya: 坏处 đúng rồi.', 'Dark eyes from a late night: 坏处 is right.'), words: ['坏处'] },
      ] },
      { said: V('Đúng! Thức khuya hại người là 坏处. Lượt cuối.', 'Right! A late night that does harm is a 坏处. Last one.'), stands: [
        { hz: '线上', under: thing('zrlate', .9), lies: true, truth: '坏处', words: ['线上', '坏处'] },
        { hz: '懒', under: thing('zrcat', .9), no: V('Mèo ngủ li bì: 懒 đúng rồi.', 'The cat sleeps and sleeps: 懒 is right.'), words: ['懒'] },
        { hz: '好处', under: thing('zrearly', .9), no: V('Người khoẻ vì dậy sớm: 好处 đúng rồi.', 'Healthy for getting up early: 好处 is right.'), words: ['好处'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '坏处', under: thing('zrlate', .9), no: V('Thức đến hai giờ: 坏处 đúng rồi.', 'Up until two: 坏处 is right.'), words: ['坏处'] },
        { hz: '懒', under: thing('zrcat', .9), no: V('Mèo con cuộn tròn: 懒 đúng rồi.', 'A curled-up kitten: 懒 is right.'), words: ['懒'] },
        { hz: '线下', under: thing('zrearly', .9), lies: true, truth: '好处', words: ['线下', '好处'] },
      ] },
    ],
  })),
  rv_s85c_hear1: hall(heard(OPERATOR, hearFour({
    row: FOUR_C, calls: CALLS_C, next: 'rv_s85c_ink1', name: () => OPERATOR, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Người trực đài đọc ba lời khuyên. Nghe rồi tới đúng hình!', 'The operator reads three pieces of advice. Listen, and go to the right picture!'),
    after: V('Lợi, hại và lười, bạn phân biệt cả!', 'Good, harm and laziness: you tell them apart!'),
  }))),
  rv_s85c_ink1: hall(mend({
    who: 'tripitaka', words: ['好处', '坏处', '懒'], trace: true, hide: true, next: 'rv_s85c_teach2',
    get only() { return { 处: PARTS.处, 坏: PARTS.坏, 懒: PARTS.懒 }; },
    holes: [
      { hz: '好处', at: 1, caption: V('lợi ích', 'a benefit'), line: '好处' },
      { hz: '坏处', at: 0, caption: V('tác hại', 'harm'), line: '坏处' },
      { hz: '懒', at: 0, caption: V('lười', 'lazy'), line: '懒' },
    ],
    say: i => [V('Sổ bị đổ nước! “LỢI ÍCH”: chữ cuối, 处.', 'Water has been spilt on the diary! “A BENEFIT”: the last character, 处.'), V('“TÁC HẠI”: chữ đầu, 坏.', '“HARM”: the first character, 坏.'), V('“LƯỜI”: 懒.', '“LAZY”: 懒.')][i],
    after: V('Trang sổ đọc được rồi. Giờ học từ chỉ mức độ thường xuyên.', 'The page can be read. Now, how often.'),
  })),
  rv_s85c_teach2: hall(teach({
    who: 'tripitaka', next: 'rv_s85c_read',
    list: [
      { ch: '老', word: '老是', say: V('Người già chống gậy: 老. 老 + 是: CỨ LUÔN LUÔN!', 'An old one with a stick: 老. 老 + 是: ALWAYS!'), does: alone('zrforget') },
      { ch: '偶', word: '偶尔', only: PARTS.偶, say: V('亻 người có sẵn. Viết 禺 bên phải: 偶. 偶 + 尔: THỈNH THOẢNG!', '亻, a person, is there. Write 禺 on the right: 偶. 偶 + 尔: NOW AND THEN!'), does: alone('zrhike') },
      { ch: '往', word: '往往', only: PARTS.往, say: V('彳 bước đi có sẵn. Viết 主 bên phải: 往, hướng tới. 往往: THƯỜNG HAY!', '彳, a step, is there. Write 主 on the right: 往, towards. 往往: OFTEN!'), does: alone('zrbusy') },
    ],
    after: V('老是, 偶尔, 往往: ba nhịp khác nhau.', '老是, 偶尔, 往往: three different rhythms.'),
  })),
  rv_s85c_read: hall(readTo({
    who: 'sandy', name: V('Sổ của thầy', 'The coach’s diary'), label: GO, button: HERE, words: ['老是', '偶尔', '往往'], row: SPOTS_C, next: 'rv_s85c_hear2',
    say: V('Ba dòng trong sổ. Đọc từng dòng: nó nói về hình nào?', 'Three lines in the diary. Read each one: which picture is it about?'),
    after: V('Ba dòng, ba nhịp!', 'Three lines, three rhythms!'),
    notices: [
      { line: 'rv_s85_keep', words: ['老是'], need: 'forget', meant: LINE_C.keep, said: V('Đúng: tin nhắn chất đống! Dòng tiếp theo.', 'Right: the messages pile up! Next line.') },
      { line: 'rv_s85_often', words: ['往往'], need: 'busy', meant: LINE_C.often, said: V('Đúng: cuối tuần đông nghẹt! Còn một dòng.', 'Right: crowded at weekends! One left.') },
      { line: 'rv_s85_odd', words: ['偶尔'], need: 'hike', meant: LINE_C.odd, said: V('', '') },
    ],
  })),
  rv_s85c_hear2: hall(heard(COACH, hearFour({
    row: SPOTS_C, calls: SPOT_CALLS_C, next: 'rv_s85c_say', name: () => COACH, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Thầy đọc lại sổ cho nghe. Nghe rồi tới đúng hình!', 'The coach reads the diary aloud. Listen, and go to the right picture!'),
    after: V('Nghe nhịp nào ra nhịp nấy!', 'You hear which rhythm is which!'),
  }))),
  rv_s85c_say: hall(counted(() => { turnC = 0; }, errands(beside(askC), {
    who: 'wukong', words: ['早', '有', '好处', '这', '偶尔', '停', '周末', '往往', '人'], whole: true, next: 'rv_s85c_ink2',
    after: V('Lợi ích, nhịp ngừng và cuối tuần đều đã ghi.', 'The benefit, the pauses and the weekends are all noted.'), rounds: ASKS_C,
  }))),
  rv_s85c_ink2: hall(mend({
    who: 'tripitaka', words: ['老是', '偶尔', '往往', '好处'], hide: true, next: 'rv_s85c_weigh',
    get only() { return { 偶: PARTS.偶, 往: PARTS.往, 处: PARTS.处 }; },
    holes: [
      { hz: '老是', at: 0, caption: V('cứ luôn luôn', 'always'), line: '老是' },
      { hz: '偶尔', at: 0, caption: V('thỉnh thoảng', 'now and then'), line: '偶尔' },
      { hz: '往往', at: 0, caption: V('thường hay', 'often'), line: '往往' },
      { hz: '好处', at: 1, caption: V('lợi ích', 'a benefit'), line: '好处' },
    ],
    say: i => [V('Viết nhịp ngừng vào sổ từ trí nhớ! “CỨ LUÔN LUÔN”: chữ đầu, 老.', 'Write the rhythms into the diary from memory! “ALWAYS”: the first character, 老.'), V('“THỈNH THOẢNG”: chữ đầu, 偶.', '“NOW AND THEN”: the first character, 偶.'), V('“THƯỜNG HAY”: chữ đầu, 往.', '“OFTEN”: the first character, 往.'), V('“LỢI ÍCH”: chữ cuối, 处.', '“A BENEFIT”: the last character, 处.')][i],
    after: V('Sổ đã ghi đủ. Giờ cân nhắc nên để máy chạy hay không.', 'The diary is complete. Now weigh whether to leave the machine on.'),
  })),
  rv_s85c_weigh: hall(heard(OPERATOR, filling(SIDES, WEIGHED, {
    label: V('Nghe rồi tìm đúng mặt của cái máy', 'Listen and find the side of the machine'), words: ['好处', '坏处', '懒'], next: 'rv_s85c_weeks', button: V('Xem cái này', 'Look at this one'), slip: 'zrfan',
    say: V('Để máy chạy thì được gì, mất gì? Nghe rồi chọn đúng mặt!', 'What is gained by leaving the machine on, and what is lost? Listen, and choose!'),
    oops: V('Bát Giới được phát một cái quạt, chẳng liên quan gì. Nghe lại nhé.', 'Pigsy is handed a fan, which helps nobody. Listen again.'), after: V('Cân xong rồi: được tin, mà mệt người. Cần lịch nghỉ hợp lý!', 'Weighed: the news gets through, but it wears him out. He needs a fair timetable!'),
  }))),
  rv_s85c_weeks: hall(finishing(WEEKS, {
    who: 'sandy', name: () => V('Sổ hai tuần', 'Two weeks of the diary'), label: V('Chữ nào còn thiếu?', 'Which word is missing?'), words: ['偶尔', '老是', '往往'], next: 'rv_s85c_day', ask: V('Chọn chữ còn thiếu!', 'Choose the missing word!'), size: .95, from: .45,
    after: V('Nhịp ngừng đã rõ. Còn một ngày lạ nhất.', 'The rhythm is clear. One day is stranger than all the rest.'),
  })),
  rv_s85c_day: hall(gapDay),
  rv_s85c_pig: hall(readable(lies({
    words: ['好处', '坏处', '懒', '老是'], next: 'rv_s85c_film',
    say: V('Bát Giới bảo mình chẳng lười chút nào. Khớp thì tới 对, không khớp thì tới 不对!', 'Pigsy says that he is not lazy at all. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới nhận là mình 偶尔 lười. Cả phòng cười: 老是 thì đúng hơn!', 'Pigsy admits that he is lazy now and then. The whole hall laughs: always, more like!'),
    rounds: [
      { line: lineOf('rv_s85_good'), honest: true, words: ['好处'], no: V('Dậy sớm mà khoẻ: 好处 nói đúng!', 'Up early and healthy: 好处 is true!'), scene: () => show('zrearly', 1.4, .1, .95) },
      { line: lineOf('rv_s85_keep'), honest: true, words: ['老是'], no: V('Ba tin chưa đọc chồng lên: 老是忘记 nói đúng!', 'Three unread messages: 老是忘记 is true!'), scene: () => show('zrforget', 1.4, .1, .95) },
      { line: lineOf('rv_s85_bad'), honest: false, words: ['坏处'], no: V('Đây là chuyến leo núi, đâu có ai thức khuya!', 'That is a climb, with nobody staying up late!'), scene: () => show('zrhike', 1.4, .1, .95) },
      { line: lineOf('rv_s85_lazy'), honest: false, words: ['懒'], no: V('Đây là người bận tối mắt với tin nhắn, đâu phải mèo con lười!', 'That is a man buried in messages, not a lazy kitten!'), scene: () => show('zrforget', 1.4, .1, .95) },
    ],
  }))),
  rv_s85c_film: hall(halves(tell({
    who: 'villager', name: () => OPERATOR, line: () => 'rv_s85_branch', next: 'rv_s85c_end', watch: ROOM,
    enter: () => { fresh(); show('zrpath', -3, -3.2, 1.1); show('zrrelay', -.6, -3.2, .9); operator(1.2, -2.6, { r: -.3, mood: 'wave' }); coach(2.8, -2.7, { r: -.4 }); place(5.1, .8); },
    text: () => V('Người trực đài lần theo đường dây ra rừng. Hôm đứt sóng, một cành cây đã mọc đè lên dây.', 'The operator follows the line into the woods. On the day of the gap, a branch had come down across it.'),
  }))),
  rv_s85c_end: hall({
    who: 'wukong', read: true, apart: true, next: 'rv_s86a_intro', watch: () => ROOM, card: () => wonCard(RELAY_C, g),
    buttons: () => [{ text: V('Chơi lại chặng này', 'Play this stage again'), key: 'N', press: () => to('rv_s85a_intro') }],
    enter: () => { spread.delete('zrathlete'); show('zrpath', -3, -3.4, 1); show('zrsitter', -.8, -3.2, .9); operator(1.2, -2.6, { r: -.2, mood: 'cheer' }); coach(2.8, -2.7, { r: -.3 }); place(5, .7); tomorrow(...RELAY_C); sfx.win(); },
    say: V('Người trực đài gửi bức vẽ con đường rừng. Cái gì đang mọc đè lên đường dây? Chơi lại chặng này, hay nghỉ ở đây?', 'The operator sends a drawing of the forest path. What is growing across the line? Play this stage again, or rest here?'),
  }),
};

for (const [steps, from] of [[ONE, 'rv_s85a_intro'], [TWO, 'rv_s85b_intro'], [THREE, 'rv_s85c_intro']] as const) onMeadow(steps, from, V('Chạy tiếp sức không người chạy', 'A relay with no runners'));
