// A river of labels (design/stage-87-plan.md): Stage 87, the thirty-fourth of Land 4 (HSK 4).
// Chapter 87A follows the narrow channel into the river and floats a paper boat where the water is deep, chapter 87B sorts the labels on a model of the bank
// and counts a reusable one only once, and chapter 87C reads two charts that move against each other, and turns them round to test the explanation.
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
import { finishing, type Scene } from './land3stage39';
import { filling, type Spot, type Told } from './land3stage47';
import { at, beside, readable } from './lost';
import { hour, onMeadow, place, put, tell, tomorrow } from './picnic';
import { halves } from './school';
import { ROOM, shine, thing } from './shop';
import { FOUR, hearFour, type Call, type Row } from './stop';

/** The new words of the three chapters (20 HSK 4 entries). */
export const RIVER_A = ['江', '流', '深', '海洋', '地球', '全球', '空气'];
export const RIVER_B = ['污染', '环保', '塑料', '扔', '桶', '节约', '浪费'];
export const RIVER_C = ['减少', '降低', '科学', '远离', '增加', '增长'];

type Both = ReturnType<typeof V>;
const RANGER = V('Người kiểm lâm', 'The ranger'), RUI = V('Tiểu Thụy', 'Rui'), RADIO = V('Đài phát thanh', 'The radio');

/** By the river of Echo Village. */
const riverside = (s: Step): Step => { const { enter } = s; return at('channel')(Object.assign(s, { enter: () => { hour(.3); enter?.(); } })); };
/** Somebody else than the one who stands there is heard. */
const heard = (who: Both, s: Step): Step => Object.assign(s, { name: () => who });
type Put = (x: number, z: number, more?: Partial<Guest>) => void;
const ranger: Put = (x, z, more = {}) => put('ranger', x, z, more), rui: Put = (x, z, more = {}) => put('graduate', x, z, more), pig: Put = (x, z, more = {}) => put('pigsy', x, z, more);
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

/** A step where one of three boards is true. It asks for no word, so it counts for none. */
const choose = (o: { name: Both; label: Both; button: Both; next: string; line: string; say: Both; after: Both; over: Thing; boards: readonly { id: string; what: Thing; no?: Both }[]; found: Thing; key: string; win?: () => void }): Step => ({
  who: 'villager', name: () => o.name, label: o.label, next: o.next, apart: true, watch: () => FOUR, say: o.say, after: o.after,
  get line() { return lineOf(o.line); },
  enter: () => { clearCloth(); clearProps(); spread.set(o.over, { x: 0, z: -3.2, y: 1.7, size: 1 }); o.boards.forEach((b, i) => show(b.what, (i - 1) * 2.8, -.7, .92)); place(2.8, 4.8); },
  go: (): Target[] => o.boards.map((b, i): Target => ({ x: (i - 1) * 2.8, z: 1.1, reach: 1.3, y: 3.4, id: b.id, button: o.button, ...b.no
    ? { no: b.no }
    : { act: () => { clearCloth(); show(o.found, 0, -1.9, 1.1); ranger(-3.4, -1.3, { r: .4, mood: 'cheer' }); rui(3.4, -1.3, { r: -.4, mood: 'cheer' }); o.win?.(); burst(0, 2, -1.2, 34, GOLD); solved(lineOf(o.key)); } } })),
});

// ---- Chapter 87A: Where it flows ------------------------------------------------------------------------------------------------------------
const FOUR_A: Row = {
  jiang: one(0, 'nljiang', 'Hai người đi dạo bên con sông rộng lúc mặt trời lặn: 去江边散步.', 'Two people stroll by a wide river at sunset: 去江边散步.', .9),
  liu: one(1, 'nlliu', 'Một người chạy xong, mồ hôi chảy đầy mặt: 脸上流了不少汗.', 'Somebody who has run, with sweat all over the face: 脸上流了不少汗.', .9),
  shen: one(2, 'nlshen', 'Nước xanh thẫm, mũi tên chỉ xuống đáy, cấm bơi: 水很深.', 'Dark water, an arrow to the bottom and no swimming: 水很深.', .9),
  ocean: one(3, 'nlocean', 'Biển rộng với cá, hai bàn tay đỡ lấy: 保护海洋环境.', 'A wide sea with fish, held by two hands: 保护海洋环境.', .9),
};
const LINE_A = {
  jiang: V('傍晚很多人喜欢去江边散步: đi dạo bên SÔNG LỚN.', '傍晚很多人喜欢去江边散步: a walk by the RIVER.'),
  liu: V('他跑了很久，脸上流了不少汗: mồ hôi CHẢY.', '他跑了很久，脸上流了不少汗: the sweat FLOWS.'),
  shen: V('这条河的水很深，不能游泳: nước SÂU.', '这条河的水很深，不能游泳: the water is DEEP.'),
  ocean: V('我们要一起保护海洋环境: ĐẠI DƯƠNG.', '我们要一起保护海洋环境: the OCEAN.'),
  earth: V('我们应该一起保护地球环境: TRÁI ĐẤT.', '我们应该一起保护地球环境: the EARTH.'),
  global: V('这家公司的产品卖到全球: khắp TOÀN CẦU.', '这家公司的产品卖到全球: all over the WORLD.'),
  air: V('雨后公园里的空气特别新鲜: KHÔNG KHÍ.', '雨后公园里的空气特别新鲜: the AIR.'),
};
const CALLS_A: Call[] = [
  { need: 'shen', words: ['深'], short: 'rv_s87_shen', full: 'rv_s87_shen_not', meant: LINE_A.shen },
  { need: 'jiang', words: ['江'], short: 'rv_s87_jiang', full: 'rv_s87_jiang_not', meant: LINE_A.jiang },
  { need: 'ocean', words: ['海洋'], short: 'rv_s87_ocean', full: 'rv_s87_ocean_not', meant: LINE_A.ocean },
  { need: 'liu', words: ['流'], short: 'rv_s87_liu', full: 'rv_s87_liu_not', meant: LINE_A.liu },
];
const SPOTS_A: Row = {
  global: one(0, 'nlglobal', 'Một thùng hàng, ba mũi tên tới ba nơi trên quả cầu: 产品卖到全球.', 'A parcel, and three arrows to three places on a globe: 产品卖到全球.', .9),
  earth: one(1, 'nlearth', 'Hai người cùng đỡ quả cầu xanh: 保护地球.', 'Two people hold up a green and blue globe: 保护地球.', .9),
  spare: spare(2),
  air: one(3, 'nlair', 'Công viên sau mưa, một người hít thở thật sâu: 空气特别新鲜.', 'A park after rain, and somebody breathes in: 空气特别新鲜.', .9),
};
const SPOT_CALLS_A: Call[] = [
  { need: 'air', words: ['空气'], short: 'rv_s87_air', full: 'rv_s87_air_not', meant: LINE_A.air },
  { need: 'earth', words: ['地球'], short: 'rv_s87_earth', full: 'rv_s87_earth_not', meant: LINE_A.earth },
  { need: 'global', words: ['全球'], short: 'rv_s87_global', full: 'rv_s87_global_not', meant: LINE_A.global },
];

let turnA = 0;
const askA = (): void => { ranger(-3.6, .2, { r: .4, mood: turnA === 0 ? 'wave' : '' }); show((['nlshen', 'nlocean', 'nlearth'] as const)[turnA] ?? 'nlearth', 3.6, -.3, .7); };
const doA = acts(ranger, () => turnA, ['nlshen', 'nlocean', 'nlearth']);
const actA = (_: string[], right: boolean): void => { doA(right); if (right) turnA++; };
const ASKS_A: Errand[] = [
  { slots: [['这条江', '这个碗'], ['很深', '很甜'], ['不能游泳', '不能睡觉']], want: ['这条江', '很深', '不能游泳'], about: ['江', '深', '游泳'], line: lineOf('rv_s87_ask_river'), does: actA,
    say: V('Có người định nhảy xuống. Báo: CON SÔNG NÀY RẤT SÂU, KHÔNG ĐƯỢC BƠI.', 'Somebody is about to jump in. Warn them: THIS RIVER IS DEEP, YOU CANNOT SWIM.'), said: V('Đúng! Người ấy rụt chân lại. Giờ chỉ đường nước chảy.', 'Right! The foot comes back. Now show where the water goes.'),
    gag: got => told(got.join(''), `${{ 这条江: 'Con sông này', 这个碗: 'Cái bát này' }[got[0]]} ${{ 很深: 'rất sâu', 很甜: 'rất ngọt' }[got[1]]}, ${{ 不能游泳: 'không được bơi', 不能睡觉: 'không được ngủ' }[got[2]]}.`, `This ${{ 这条江: 'river', 这个碗: 'bowl' }[got[0]]} is ${{ 很深: 'deep', 很甜: 'sweet' }[got[1]]}, and you cannot ${{ 不能游泳: 'swim', 不能睡觉: 'sleep' }[got[2]]}.`, [
      V('Bát Giới lao vào tô canh bơi một vòng. CON SÔNG này là 这条江.', 'Pigsy dives into a soup bowl for a swim. THIS RIVER is 这条江.'), V('Nghe “ngọt”, ai cũng cúi xuống nếm nước sông. SÂU là 深.', 'At the word sweet, everybody bends to taste the river. DEEP is 深.'), V('Người ấy thôi ngủ, rồi vẫn nhảy xuống. BƠI là 游泳.', 'He stays wide awake, and jumps in all the same. To SWIM is 游泳.')], got, ['这条江', '很深', '不能游泳']) },
  { slots: [['江水', '作业'], ['向海洋', '向厨房'], ['流去', '跳舞']], want: ['江水', '向海洋', '流去'], about: ['江', '海洋', '流'], line: lineOf('rv_s87_ask_flow'), does: actA,
    say: V('Kể đường đi của thẻ: NƯỚC SÔNG CHẢY RA BIỂN LỚN.', 'Tell the way the tags would go: THE RIVER WATER FLOWS TO THE OCEAN.'), said: V('Đúng! Mấy chiếc thẻ nhúc nhích được một chút.', 'Right! A few of the tags stir a little.'),
    gag: got => told(got.join(''), `${{ 江水: 'Nước sông', 作业: 'Bài tập' }[got[0]]} ${{ 流去: 'chảy', 跳舞: 'nhảy múa' }[got[2]]} ${{ 向海洋: 'về phía biển lớn', 向厨房: 'về phía nhà bếp' }[got[1]]}.`, `The ${{ 江水: 'river water', 作业: 'homework' }[got[0]]} ${{ 流去: 'flows', 跳舞: 'dances' }[got[2]]} ${{ 向海洋: 'to the ocean', 向厨房: 'to the kitchen' }[got[1]]}.`, [
      V('Vở bài tập trôi đi, cả lớp vỗ tay. NƯỚC SÔNG là 江水.', 'The homework floats away, and the class applauds. RIVER WATER is 江水.'), V('Bát Giới đứng ở bếp há miệng chờ sẵn. BIỂN LỚN là 海洋.', 'Pigsy waits in the kitchen with his mouth open. The OCEAN is 海洋.'), V('Con sông lắc hông, tạt nước ướt cả làng. CHẢY là 流.', 'The river sways its hips and splashes the village. To FLOW is 流.')], got, ['江水', '向海洋', '流去']) },
  { slots: [['我们要保护', '我们要吃掉'], ['地球的', '面条里的'], ['空气', '鸡蛋']], want: ['我们要保护', '地球的', '空气'], about: ['保护', '地球', '空气'], line: lineOf('rv_s87_ask_earth'), does: actA,
    say: V('Nói điều cả làng muốn làm: CHÚNG TA PHẢI GIỮ GÌN KHÔNG KHÍ CỦA TRÁI ĐẤT.', 'Say what the village means to do: WE MUST PROTECT THE AIR OF THE EARTH.'),
    gag: got => told(got.join(''), `Chúng ta phải ${{ 我们要保护: 'giữ gìn', 我们要吃掉: 'ăn hết' }[got[0]]} ${{ 空气: 'không khí', 鸡蛋: 'quả trứng' }[got[2]]} ${{ 地球的: 'của Trái Đất', 面条里的: 'trong bát mì' }[got[1]]}.`, `We must ${{ 我们要保护: 'protect', 我们要吃掉: 'eat up' }[got[0]]} the ${{ 空气: 'air', 鸡蛋: 'egg' }[got[2]]} ${{ 地球的: 'of the Earth', 面条里的: 'in the noodles' }[got[1]]}.`, [
      V('Bát Giới há to miệng đớp không khí. GIỮ GÌN là 保护.', 'Pigsy opens wide and bites the air. To PROTECT is 保护.'), V('Cả làng ngồi canh bát mì suốt đêm. TRÁI ĐẤT là 地球.', 'The village stands guard over a bowl of noodles all night. The EARTH is 地球.'), V('Quả trứng được đội mũ giáp, ai cũng cúi chào. KHÔNG KHÍ là 空气.', 'The egg gets a helmet, and everybody bows to it. AIR is 空气.')], got, ['我们要保护', '地球的', '空气']) },
];

/** Three stretches of the river on the table map. The sign says how deep each is. */
const boat = choose({
  name: RANGER, label: V('Đoạn nào nước sâu?', 'Which stretch is deep?'), button: V('Thả thuyền đoạn này', 'Float the boat here'), next: 'rv_s87a_pig', line: 'rv_s87_boat', over: 'nlmap', found: 'nlboat', key: 'rv_s87_boat',
  say: V('Đặt thuyền giấy vào đoạn nước sâu. Đọc số mét trên biển, đừng nhìn màu nước thôi.', 'Set the paper boat on the deep stretch. Read the metres on the sign, and not only the colour.'),
  after: V('Thuyền giấy trôi thẳng qua khúc sâu, không quay vòng nữa!', 'The paper boat sails straight along the deep reach, and circles no more!'),
  boards: [
    { id: 'shallow', what: 'nlreachshallow', no: V('Chỗ này nước chỉ 0.3 mét, người lội còn hở đầu gối. Thuyền mắc cạn!', 'Only 0.3 metres here, and a wader’s knees stay dry. The boat runs aground!') },
    { id: 'deep', what: 'nlreachdeep' },
    { id: 'swirl', what: 'nlreachswirl', no: V('Ở đây có xoáy nước: thuyền cứ quay vòng tròn, chẳng đi đến đâu!', 'A whirlpool: the boat goes round and round in a circle and gets nowhere!') },
  ],
});

const ONE: Record<string, Step> = {
  rv_s87a_intro: riverside(halves(tell({
    who: 'villager', name: () => RANGER, line: () => 'rv_s87_more', next: 'rv_s87a_teach1', watch: ROOM,
    enter: () => { fresh(); show('nltags', -2.3, -3.2, 1); ranger(.1, -2.6, { r: -.2, mood: 'wave' }); rui(1.8, -2.6, { r: -.4 }); place(4.9, .7); },
    text: () => V('Ánh sáng chạy theo con mương hẹp ra dòng sông đầy thẻ tên. Thẻ nào cũng ghi 已经送到, vậy mà dòng sông gần như không nhúc nhích.', 'The light runs along a narrow channel into a river full of name tags. Every tag says 已经送到, and yet the river has barely moved.'),
  }))),
  rv_s87a_teach1: riverside(teach({
    who: 'sandy', next: 'rv_s87a_signs',
    list: [
      { ch: '江', word: '江', only: PARTS.江, say: V('氵 nước có sẵn. Viết 工 bên phải: 江, sông lớn!', '氵, water, is there. Write 工 on the right: 江, a great river!'), does: alone('nljiang') },
      { ch: '流', word: '流', only: PARTS.流, say: V('氵 nước có sẵn. Viết phần bên phải, như nước đổ xuống: 流, CHẢY!', '氵, water, is there. Write the right side, like water pouring down: 流, to FLOW!'), does: alone('nlliu') },
      { ch: '深', word: '深', only: PARTS.深, say: V('氵 nước có sẵn. Viết phần bên phải, như hang dưới nước: 深, SÂU!', '氵, water, is there. Write the right side, like a cave under water: 深, DEEP!'), does: alone('nlshen') },
      { ch: '洋', word: '海洋', only: PARTS.洋, say: V('氵 nước có sẵn. Viết 羊 con cừu: 洋, biển khơi. 海 + 洋: ĐẠI DƯƠNG!', '氵, water, is there. Write 羊, a sheep: 洋, the open sea. 海 + 洋: the OCEAN!'), does: alone('nlocean') },
    ],
    after: V('江 流 về 海洋, nơi nước rất 深.', 'A 江 流 to the 海洋, where the water is very 深.'),
  })),
  rv_s87a_signs: riverside(impostor({
    who: 'sandy', words: ['江', '流', '深', '海洋', '广告', '密码', '记者'], next: 'rv_s87a_hear1',
    say: V('Nước đã làm nhãn trên bản đồ trôi lẫn, mỗi lượt sai một nhãn. Cái nào?', 'The water has mixed up the labels on the map, and each time one is wrong. Which one?'),
    after: V('Nhãn đã về đúng chỗ. Giờ nghe người kiểm lâm nhé!', 'The labels are back. Now listen to the ranger!'),
    rounds: [
      { said: V('Đúng! Con sông rộng để đi dạo là 江. Thêm lượt nữa.', 'Right! The wide river you stroll by is a 江. Once more.'), stands: [
        { hz: '流', under: thing('nlliu', .9), no: V('Mồ hôi đang chảy: 流 đúng rồi.', 'The sweat is flowing: 流 is right.'), words: ['流'] },
        { hz: '广告', under: thing('nljiang', .9), lies: true, truth: '江', words: ['广告', '江'] },
        { hz: '深', under: thing('nlshen', .9), no: V('Mũi tên chỉ tận đáy: 深 đúng rồi.', 'The arrow goes right to the bottom: 深 is right.'), words: ['深'] },
      ] },
      { said: V('Đúng! Biển rộng ôm cá là 海洋. Lượt cuối.', 'Right! The wide sea with its fish is the 海洋. Last one.'), stands: [
        { hz: '深', under: thing('nlshen', .9), no: V('Nước xanh thẫm, cấm bơi: 深 đúng rồi.', 'Dark water, no swimming: 深 is right.'), words: ['深'] },
        { hz: '密码', under: thing('nlocean', .9), lies: true, truth: '海洋', words: ['密码', '海洋'] },
        { hz: '江', under: thing('nljiang', .9), no: V('Đi dạo bên bờ: 江 đúng rồi.', 'A walk on its bank: 江 is right.'), words: ['江'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '记者', under: thing('nlliu', .9), lies: true, truth: '流', words: ['记者', '流'] },
        { hz: '海洋', under: thing('nlocean', .9), no: V('Cá bơi giữa biển khơi: 海洋 đúng rồi.', 'Fish in the open sea: 海洋 is right.'), words: ['海洋'] },
        { hz: '深', under: thing('nlshen', .9), no: V('Đáy ở tít dưới: 深 đúng rồi.', 'The bottom is far below: 深 is right.'), words: ['深'] },
      ] },
    ],
  })),
  rv_s87a_hear1: riverside(heard(RANGER, hearFour({
    row: FOUR_A, calls: CALLS_A, next: 'rv_s87a_ink1', name: () => RANGER, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Người kiểm lâm kể từng đoạn đường nước. Nghe rồi tới đúng hình!', 'The ranger describes the river, stretch by stretch. Listen, and go to the right picture!'),
    after: V('Bốn câu, bốn khúc nước, bạn nghe ra hết!', 'Four lines and four waters, and you heard them all!'),
  }))),
  rv_s87a_ink1: riverside(mend({
    who: 'tripitaka', words: ['江', '流', '深', '海洋'], trace: true, hide: true, next: 'rv_s87a_teach2',
    get only() { return { 江: PARTS.江, 流: PARTS.流, 深: PARTS.深, 洋: PARTS.洋 }; },
    holes: [
      { hz: '江', at: 0, caption: V('sông lớn', 'a great river'), line: '江' },
      { hz: '流', at: 0, caption: V('chảy', 'to flow'), line: '流' },
      { hz: '深', at: 0, caption: V('sâu', 'deep'), line: '深' },
      { hz: '海洋', at: 1, caption: V('đại dương', 'the ocean'), line: '海洋' },
    ],
    say: i => [V('Nước làm nhoè bản đồ! “SÔNG LỚN”: 江.', 'The water has smudged the map! “A GREAT RIVER”: 江.'), V('“CHẢY”: 流.', '“TO FLOW”: 流.'), V('“SÂU”: 深.', '“DEEP”: 深.'), V('“ĐẠI DƯƠNG”: chữ cuối, 洋.', '“THE OCEAN”: the last character, 洋.')][i],
    after: V('Bản đồ rõ rồi. Dòng sông này nối tới đâu?', 'The map is clear. So where does this river lead?'),
  })),
  rv_s87a_teach2: riverside(teach({
    who: 'tripitaka', next: 'rv_s87a_read',
    list: [
      { ch: '地', word: '地球', only: PARTS.地, say: V('土 đất có sẵn. Viết 也 bên phải: 地, đất. 地 + 球 quả cầu: TRÁI ĐẤT!', '土, earth, is there. Write 也 on the right: 地, the ground. 地 + 球, a ball: the EARTH!'), does: alone('nlearth') },
      { ch: '全', word: '全球', say: V('Ngọc 王 nguyên vẹn dưới mái nhà: 全, trọn. 全 + 球: TOÀN CẦU!', 'A whole jade under a roof: 全, all of it. 全 + 球: the WHOLE WORLD!'), does: alone('nlglobal') },
      { ch: '空', word: '空气', only: PARTS.空, say: V('Cái hang 穴 có sẵn. Viết 工 ở dưới: 空, trống. 空 + 气 hơi: KHÔNG KHÍ!', 'The cave, 穴, is there. Write 工 below: 空, empty. 空 + 气, breath: the AIR!'), does: alone('nlair') },
    ],
    after: V('地球 lớn, 全球 là khắp nơi, 空气 để thở.', 'The 地球 is big, 全球 is everywhere on it, and 空气 is what we breathe.'),
  })),
  rv_s87a_read: riverside(readTo({
    who: 'sandy', name: V('Giấy nhớ bên bờ sông', 'Notes by the river'), label: GO, button: HERE, words: ['地球', '全球', '空气'], row: SPOTS_A, next: 'rv_s87a_hear2',
    say: V('Ba mẩu giấy cắm bên bờ. Đọc từng mẩu: nó nói về hình nào?', 'Three notes are stuck in the bank. Read each one: which picture is it about?'),
    after: V('Ba mẩu giấy về đúng chỗ rồi!', 'All three notes are in their places!'),
    notices: [
      { line: 'rv_s87_earth', words: ['地球'], need: 'earth', meant: LINE_A.earth, said: V('Đúng: cùng giữ quả đất! Mẩu tiếp theo.', 'Right: keeping the Earth safe! Next note.') },
      { line: 'rv_s87_global', words: ['全球'], need: 'global', meant: LINE_A.global, said: V('Đúng: hàng đi khắp thế giới! Còn một mẩu.', 'Right: goods that travel the world! One left.') },
      { line: 'rv_s87_air', words: ['空气'], need: 'air', meant: LINE_A.air, said: V('', '') },
    ],
  })),
  rv_s87a_hear2: riverside(heard(RUI, hearFour({
    row: SPOTS_A, calls: SPOT_CALLS_A, next: 'rv_s87a_say', name: () => RUI, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Tiểu Thụy đọc những dòng in sau lưng thẻ. Nghe rồi tới đúng hình!', 'Rui reads what is printed on the backs of the tags. Listen, and go to the right picture!'),
    after: V('Thẻ nào ra thẻ nấy. Tiểu Thụy ghi vào sổ.', 'Every tag is placed, and Rui notes it down.'),
  }))),
  rv_s87a_say: riverside(counted(() => { turnA = 0; }, errands(beside(askA), {
    who: 'wukong', words: ['江', '深', '游泳', '海洋', '流', '保护', '地球', '空气'], whole: true, next: 'rv_s87a_ink2',
    after: V('Đã cảnh báo, đã chỉ đường, đã nói điều mình muốn giữ.', 'The warning is given, the way is told, and you have said what you want to keep.'), rounds: ASKS_A,
  }))),
  rv_s87a_ink2: riverside(mend({
    who: 'tripitaka', words: ['地球', '全球', '空气', '海洋'], hide: true, next: 'rv_s87a_boat',
    get only() { return { 地: PARTS.地, 海: PARTS.海 }; },
    holes: [
      { hz: '地球', at: 0, caption: V('Trái Đất', 'the Earth'), line: '地球' },
      { hz: '全球', at: 0, caption: V('toàn cầu', 'the whole world'), line: '全球' },
      { hz: '空气', at: 1, caption: V('không khí', 'air'), line: '空气' },
      { hz: '海洋', at: 0, caption: V('đại dương', 'the ocean'), line: '海洋' },
    ],
    say: i => [V('Ghi sổ kiểm lâm từ trí nhớ! “TRÁI ĐẤT”: chữ đầu, 地.', 'Write the ranger’s log from memory! “THE EARTH”: the first character, 地.'), V('“TOÀN CẦU”: chữ đầu, 全.', '“THE WHOLE WORLD”: the first character, 全.'), V('“KHÔNG KHÍ”: chữ cuối, 气.', '“AIR”: the last character, 气.'), V('“ĐẠI DƯƠNG”: chữ đầu, 海.', '“THE OCEAN”: the first character, 海.')][i],
    after: V('Sổ đủ chữ. Giờ thả chiếc thuyền giấy trên bản đồ!', 'The log is complete. Now set the paper boat on the map!'),
  })),
  rv_s87a_boat: riverside(boat),
  rv_s87a_pig: riverside(readable(lies({
    words: ['江', '海洋', '地球', '全球'], next: 'rv_s87a_end',
    say: V('Bát Giới làm hướng dẫn viên trên sông. Khớp thì tới 对, không khớp thì tới 不对!', 'Pigsy guides the river tour. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới đòi bơi ra biển tìm bánh bao. Người kiểm lâm giữ lại.', 'Pigsy wants to swim to the ocean to look for buns. The ranger holds him back.'),
    rounds: [
      { line: lineOf('rv_s87_jiang'), honest: true, words: ['江'], no: V('Mặt trời lặn, hai người đi dạo bên sông: 去江边散步 nói đúng!', 'The sun sets and two people stroll by the river: 去江边散步 is true!'), scene: () => show('nljiang', 1.4, .1, .95) },
      { line: lineOf('rv_s87_ocean'), honest: false, words: ['海洋'], no: V('Đây là công viên sau mưa, chẳng có biển nào cả!', 'That is a park after rain, and there is no sea in it!'), scene: () => show('nlair', 1.4, .1, .95) },
      { line: lineOf('rv_s87_global'), honest: false, words: ['全球'], no: V('Đây là nước sâu cấm bơi, đâu phải hàng đi khắp thế giới!', 'That is deep water with no swimming, and no goods going round the world!'), scene: () => show('nlshen', 1.4, .1, .95) },
      { line: lineOf('rv_s87_earth'), honest: true, words: ['地球'], no: V('Hai người đỡ quả cầu xanh: 保护地球 nói đúng!', 'Two people hold up the globe: 保护地球 is true!'), scene: () => show('nlearth', 1.4, .1, .95) },
    ],
  }))),
  rv_s87a_end: riverside({
    who: 'wukong', read: true, apart: true, next: 'rv_s87b_intro', watch: () => ROOM, card: () => wonCard(RIVER_A, g),
    enter: () => { show('nlboat', -2.2, -3.2, 1.1); ranger(-.1, -2.7, { r: .2, mood: 'cheer' }); rui(1.8, -2.6, { r: -.4, mood: 'cheer' }); place(4.9, .6); tomorrow(...RIVER_A); sfx.win(); },
    say: V('水流的路找到了: đã tìm ra đường nước chảy. Nhưng thẻ vẫn đầy sông. Nghỉ ở đây hay đi tiếp?', '水流的路找到了: the course of the current is found. But the tags still fill the river. Rest here, or go on?'),
  }),
};

// ---- Chapter 87B: Clear the model -----------------------------------------------------------------------------------------------------------
const FOUR_B: Row = {
  smog: one(0, 'nlsmog', 'Ống khói nhả mây xám, một người đeo khẩu trang: 减少空气污染.', 'Chimneys puff grey clouds, and somebody wears a mask: 减少空气污染.', .9),
  eco: one(1, 'nleco', 'Một người xách túi vải đi mua đồ, có dấu tích xanh: 带布袋又方便又环保.', 'Somebody shops with a cloth bag, and a green tick: 带布袋又方便又环保.', .9),
  plastic: one(2, 'nlplastic', 'Một đống túi ni lông, mũi tên đỏ chỉ xuống: 少用塑料袋.', 'A heap of thin bags and a red arrow down: 少用塑料袋.', .9),
  throw: one(3, 'nlthrow', 'Một người ném cục giấy vào thùng: 把垃圾扔进垃圾桶.', 'Somebody throws rubbish into a bin: 把垃圾扔进垃圾桶.', .9),
};
const LINE_B = {
  smog: V('我们要减少空气污染: giảm Ô NHIỄM.', '我们要减少空气污染: less POLLUTION.'),
  eco: V('带布袋既方便又环保: THÂN THIỆN MÔI TRƯỜNG.', '带布袋既方便又环保: GREEN, good for nature.'),
  plastic: V('我们应该少用塑料袋: túi NHỰA.', '我们应该少用塑料袋: PLASTIC bags.'),
  throw: V('请把垃圾扔进垃圾桶里: hãy VỨT rác.', '请把垃圾扔进垃圾桶里: THROW the rubbish in.'),
  pail: V('请把纸扔进垃圾桶里: cái THÙNG.', '请把纸扔进垃圾桶里: the BIN.'),
  save: V('我们平时要注意节约用水: TIẾT KIỆM nước.', '我们平时要注意节约用水: SAVE water.'),
  waste: V('时间很宝贵，不要浪费时间: đừng LÃNG PHÍ.', '时间很宝贵，不要浪费时间: do not WASTE it.'),
};
const CALLS_B: Call[] = [
  { need: 'throw', words: ['扔'], short: 'rv_s87_throw', full: 'rv_s87_throw_not', meant: LINE_B.throw },
  { need: 'smog', words: ['污染'], short: 'rv_s87_smog', full: 'rv_s87_smog_not', meant: LINE_B.smog },
  { need: 'plastic', words: ['塑料'], short: 'rv_s87_plastic', full: 'rv_s87_plastic_not', meant: LINE_B.plastic },
  { need: 'eco', words: ['环保'], short: 'rv_s87_eco', full: 'rv_s87_eco_not', meant: LINE_B.eco },
];
const SPOTS_B: Row = {
  spare: spare(0),
  waste: one(1, 'nlwaste', 'Đồng hồ chạy, một người ngủ gật bên cạnh: 不要浪费时间.', 'The clock runs on while somebody dozes beside it: 不要浪费时间.', .9),
  pail: one(2, 'nlpail', 'Một tờ giấy rơi vào cái thùng gỗ: 把纸扔进垃圾桶.', 'A sheet of paper drops into a wooden bucket: 把纸扔进垃圾桶.', .9),
  save: one(3, 'nlsave', 'Một người khoá vòi nước, chỉ còn một giọt: 节约用水.', 'Somebody turns off a tap, and one drop is left: 节约用水.', .9),
};
const SPOT_CALLS_B: Call[] = [
  { need: 'save', words: ['节约'], short: 'rv_s87_save', full: 'rv_s87_save_not', meant: LINE_B.save },
  { need: 'pail', words: ['桶'], short: 'rv_s87_pail', full: 'rv_s87_pail_not', meant: LINE_B.pail },
  { need: 'waste', words: ['浪费'], short: 'rv_s87_waste', full: 'rv_s87_waste_not', meant: LINE_B.waste },
];

let turnB = 0;
const askB = (): void => { rui(-3.6, .2, { r: .4, mood: turnB === 0 ? 'wave' : '' }); show((['nlpail', 'nlsave', 'nlplastic'] as const)[turnB] ?? 'nlplastic', 3.6, -.3, .7); };
const doB = acts(rui, () => turnB, ['nlpail', 'nlsave', 'nlplastic']);
const actB = (_: string[], right: boolean): void => { doB(right); if (right) turnB++; };
const ASKS_B: Errand[] = [
  { slots: [['请把塑料瓶子', '请把小猫'], ['扔进', '借给'], ['这个桶里', '我的帽子里']], want: ['请把塑料瓶子', '扔进', '这个桶里'], about: ['塑料', '扔', '桶'], line: lineOf('rv_s87_ask_bin'), does: actB,
    say: V('Trên mô hình có một chai nhựa. Nói: HÃY BỎ CHAI NHỰA VÀO CÁI THÙNG NÀY.', 'There is a plastic bottle on the model. Say: PLEASE THROW THE PLASTIC BOTTLE INTO THIS BIN.'), said: V('Đúng! Chai rơi trúng thùng xanh. Giờ nói chuyện nước.', 'Right! The bottle lands in the blue bin. Now about the water.'),
    gag: got => told(got.join(''), `Hãy ${{ 扔进: 'bỏ', 借给: 'cho mượn' }[got[1]]} ${{ 请把塑料瓶子: 'chai nhựa', 请把小猫: 'mèo con' }[got[0]]} ${{ 这个桶里: 'vào thùng này', 我的帽子里: 'vào mũ tôi' }[got[2]]}.`, `Please ${{ 扔进: 'throw', 借给: 'lend' }[got[1]]} the ${{ 请把塑料瓶子: 'plastic bottle', 请把小猫: 'kitten' }[got[0]]} ${{ 这个桶里: 'into this bin', 我的帽子里: 'to my hat' }[got[2]]}.`, [
      V('Mèo con nhảy phóc ra, lườm cả làng. CHAI NHỰA là 塑料瓶子.', 'The kitten leaps out and glares at the village. A PLASTIC BOTTLE is 塑料瓶子.'), V('Cho mượn chai thì mai lại nhận về y nguyên! VỨT VÀO là 扔进.', 'Lend a bottle and it comes back tomorrow! To THROW INTO is 扔进.'), V('Cái mũ kêu loảng xoảng mỗi bước đi. CÁI THÙNG NÀY là 这个桶.', 'The hat clanks at every step. THIS BIN is 这个桶.')], got, ['请把塑料瓶子', '扔进', '这个桶里']) },
  { slots: [['我们要', '小狗要'], ['节约', '喝光'], ['用水', '用火']], want: ['我们要', '节约', '用水'], about: ['节约', '水', '要'], line: lineOf('rv_s87_ask_save'), does: actB,
    say: V('Vòi nước mô hình còn nhỏ giọt. Nói: CHÚNG TA PHẢI TIẾT KIỆM NƯỚC.', 'The model tap still drips. Say: WE MUST SAVE WATER.'), said: V('Đúng! Vòi khoá chặt. Còn chỗ giấy kia.', 'Right! The tap is shut tight. Now that paper.'),
    gag: got => told(got.join(''), `${{ 我们要: 'Chúng ta phải', 小狗要: 'Chó con phải' }[got[0]]} ${{ 节约: 'tiết kiệm', 喝光: 'uống cạn' }[got[1]]} ${{ 用水: 'nước', 用火: 'lửa' }[got[2]]}.`, `${{ 我们要: 'We must', 小狗要: 'The puppy must' }[got[0]]} ${{ 节约: 'save', 喝光: 'drink up' }[got[1]]} the ${{ 用水: 'water', 用火: 'fire' }[got[2]]}.`, [
      V('Chó con nhận việc, ngồi canh cái vòi và liếm từng giọt. CHÚNG TA là 我们.', 'The puppy takes the job and licks every drop. WE is 我们.'), V('Bát Giới uống đến tròn như quả bóng. TIẾT KIỆM là 节约.', 'Pigsy drinks until he is as round as a ball. To SAVE is 节约.'), V('Bếp tắt ngúm, cơm sống nhăn. NƯỚC là 水.', 'The stove goes out and the rice stays raw. WATER is 水.')], got, ['我们要', '节约', '用水']) },
  { slots: [['请别', '请多'], ['浪费', '喜欢'], ['这些纸', '这些鱼']], want: ['请别', '浪费', '这些纸'], about: ['别', '浪费', '纸'], line: lineOf('rv_s87_ask_waste'), does: actB,
    say: V('Bát Giới xé giấy làm hoa. Nói: XIN ĐỪNG PHÍ CHỖ GIẤY NÀY.', 'Pigsy tears paper into flowers. Say: PLEASE DON’T WASTE THIS PAPER.'),
    gag: got => told(got.join(''), `${{ 请别: 'Xin đừng', 请多: 'Xin hãy' }[got[0]]} ${{ 浪费: 'phí', 喜欢: 'thích' }[got[1]]}${got[0] === '请多' ? ' thêm' : ''} ${{ 这些纸: 'chỗ giấy này', 这些鱼: 'mấy con cá này' }[got[2]]}.`, `Please ${{ 请别: 'do not', 请多: 'do more and' }[got[0]]} ${{ 浪费: 'waste', 喜欢: 'like' }[got[1]]} ${{ 这些纸: 'this paper', 这些鱼: 'these fish' }[got[2]]}.`, [
      V('Bát Giới được khuyến khích, xé thêm cả chồng. ĐỪNG là 别.', 'Encouraged, Pigsy tears up a whole stack more. DON’T is 别.'), V('Bát Giới gật lia lịa: thích lắm, xé tiếp. PHÍ là 浪费.', 'Pigsy nods: he likes it very much, and tears on. To WASTE is 浪费.'), V('Con cá ngơ ngác: nó đâu có làm gì. GIẤY là 纸.', 'The fish look puzzled, for they did nothing. PAPER is 纸.')], got, ['请别', '浪费', '这些纸']) },
];

type Bin = 'plastic' | 'paper' | 'again' | 'food';
const BINS: Spot<Bin>[] = [
  { k: 'paper', x: -4.2, open: 'nlqbpaper', full: 'nllbpaper', is: V('Đây là thùng đựng giấy.', 'This is the bin for paper.') },
  { k: 'food', x: -1.4, open: 'nlqbfood', full: 'nllbfood', is: V('Đây là thùng đựng thức ăn thừa.', 'This is the bin for food scraps.') },
  { k: 'plastic', x: 1.4, open: 'nlqbplastic', full: 'nllbplastic', is: V('Đây là thùng đựng chai nhựa.', 'This is the bin for plastic bottles.') },
  { k: 'again', x: 4.2, open: 'nlqbagain', full: 'nllbagain', is: V('Đây là giỏ đựng túi vải để dùng lại.', 'This is the basket for cloth bags to use again.') },
];
const SORTED: Told<Bin>[] = [
  { need: 'plastic', key: 'rv_s87_to_plastic', words: ['塑料'], meant: V('请找放塑料瓶子的桶: thùng CHAI NHỰA.', '请找放塑料瓶子的桶: the bin for PLASTIC bottles.'), said: V('Đúng: chai nhựa vào chỗ của nó! Còn hai nhãn.', 'Right: the bottles are where they belong! Two labels left.') },
  { need: 'paper', key: 'rv_s87_to_paper', words: ['扔'], meant: V('这张旧报纸应该扔到哪儿: tờ BÁO CŨ là giấy.', '这张旧报纸应该扔到哪儿: an old NEWSPAPER is paper.'), said: V('Đúng: báo cũ là giấy! Còn một nhãn.', 'Right: old news is paper! One label left.') },
  { need: 'again', key: 'rv_s87_to_again', words: ['环保'], meant: V('布袋下次还能用: túi vải DÙNG LẠI được.', '布袋下次还能用: a cloth bag can be used AGAIN.'), said: V('', '') },
];

const ONCE = choose({
  name: RUI, label: V('Bản đếm nào đúng?', 'Which count is right?'), button: V('Bản đếm này', 'This count'), next: 'rv_s87b_pig', line: 'rv_s87_once', over: 'nlmodel', found: 'nlcountonce', key: 'rv_s87_once',
  say: V('Cái túi vải này được dùng đi dùng lại. Nhãn của nó phải ghi mấy lần?', 'This cloth bag is used again and again. How often should its label be written down?'),
  after: V('Ghi một lần là đủ. Nhãn ghi trùng bật ra khỏi danh sách!', 'Once is enough. The doubled entry pops back off the list!'),
  boards: [
    { id: 'twice', what: 'nlcounttwice', no: V('Hai dòng cho một cái túi: dòng thừa bật ngược ra, bộp! Chỉ một cái túi thôi.', 'Two lines for one bag: the extra one pops back out, plop! There is only one bag.') },
    { id: 'once', what: 'nlcountonce' },
    { id: 'none', what: 'nlcountnone', no: V('Không ghi gì thì cái túi biến mất khỏi sổ. Nó vẫn đang ở đây mà!', 'With nothing written, the bag vanishes from the list. But it is still right here!') },
  ],
});

const TWO: Record<string, Step> = {
  rv_s87b_intro: riverside(halves(tell({
    who: 'villager', name: () => RUI, line: () => 'rv_s87_sent', next: 'rv_s87b_teach1', watch: ROOM,
    enter: () => { fresh(); show('nlmodel', -2.3, -3, 1); ranger(.1, -2.6, { r: -.2 }); rui(1.8, -2.6, { r: -.4, mood: 'wave' }); place(4.9, .7); },
    text: () => V('Tiểu Thụy dựng mô hình bờ sông để phân loại thẻ.', 'Rui builds a model of the bank to sort the tags.'),
  }))),
  rv_s87b_teach1: riverside(teach({
    who: 'sandy', next: 'rv_s87b_signs',
    list: [
      { ch: '污', word: '污染', only: PARTS.污, say: V('氵 nước có sẵn. Viết 亏 bên phải: 污, bẩn. 污 + 染 nhuộm: Ô NHIỄM!', '氵, water, is there. Write 亏 on the right: 污, dirty. 污 + 染, to dye: POLLUTION!'), does: alone('nlsmog') },
      { ch: '环', word: '环保', only: PARTS.环, say: V('王 ngọc có sẵn. Viết 不 bên phải: 环, vòng. 环 + 保 giữ: BẢO VỆ MÔI TRƯỜNG!', '王, jade, is there. Write 不 on the right: 环, a ring around us. 环 + 保, to keep: GREEN!'), does: alone('nleco') },
      { ch: '塑', word: '塑料', only: PARTS.塑, say: V('Phần trên có sẵn. Viết 土 đất ở dưới: 塑, nặn. 塑 + 料 vật liệu: NHỰA!', 'The top is there. Write 土, clay, below: 塑, to mould. 塑 + 料, material: PLASTIC!'), does: alone('nlplastic') },
      { ch: '扔', word: '扔', only: PARTS.扔, say: V('扌 bàn tay có sẵn. Viết 乃 bên phải: 扔, VỨT!', '扌, a hand, is there. Write 乃 on the right: 扔, to THROW AWAY!'), does: alone('nlthrow') },
    ],
    after: V('Đừng 扔 塑料 xuống sông: thế là 污染, không 环保!', 'Do not 扔 塑料 into the river: that is 污染, and it is not 环保!'),
  })),
  rv_s87b_signs: riverside(impostor({
    who: 'sandy', words: ['污染', '环保', '塑料', '扔', '全球', '空气', '流'], next: 'rv_s87b_hear1',
    say: V('Bát Giới dán lại nhãn trên mô hình, mỗi lượt sai một cái. Cái nào?', 'Pigsy has relabelled the model, and each time one is wrong. Which one?'),
    after: V('Mô hình gọn rồi. Giờ nghe nhé!', 'The model is tidy. Now listen!'),
    rounds: [
      { said: V('Đúng! Khói bụi làm bẩn trời là 污染. Thêm lượt nữa.', 'Right! Smoke that dirties the sky is 污染. Once more.'), stands: [
        { hz: '环保', under: thing('nleco', .9), no: V('Túi vải, dùng lại được: 环保 đúng rồi.', 'A cloth bag used again: 环保 is right.'), words: ['环保'] },
        { hz: '全球', under: thing('nlsmog', .9), lies: true, truth: '污染', words: ['全球', '污染'] },
        { hz: '扔', under: thing('nlthrow', .9), no: V('Cục giấy bay vào thùng: 扔 đúng rồi.', 'Rubbish flies into the bin: 扔 is right.'), words: ['扔'] },
      ] },
      { said: V('Đúng! Túi và chai mỏng nhẹ là 塑料. Lượt cuối.', 'Right! The thin bags and the bottle are 塑料. Last one.'), stands: [
        { hz: '污染', under: thing('nlsmog', .9), no: V('Khói đen mù mịt: 污染 đúng rồi.', 'Dirty smoke everywhere: 污染 is right.'), words: ['污染'] },
        { hz: '空气', under: thing('nlplastic', .9), lies: true, truth: '塑料', words: ['空气', '塑料'] },
        { hz: '环保', under: thing('nleco', .9), no: V('Đi chợ mang túi vải: 环保 đúng rồi.', 'Shopping with a cloth bag: 环保 is right.'), words: ['环保'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '流', under: thing('nlthrow', .9), lies: true, truth: '扔', words: ['流', '扔'] },
        { hz: '塑料', under: thing('nlplastic', .9), no: V('Túi ni lông và chai nhựa: 塑料 đúng rồi.', 'Thin bags and a bottle: 塑料 is right.'), words: ['塑料'] },
        { hz: '环保', under: thing('nleco', .9), no: V('Cái túi vải có dấu tích: 环保 đúng rồi.', 'A cloth bag with a tick: 环保 is right.'), words: ['环保'] },
      ] },
    ],
  })),
  rv_s87b_hear1: riverside(heard(RUI, hearFour({
    row: FOUR_B, calls: CALLS_B, next: 'rv_s87b_ink1', name: () => RUI, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Tiểu Thụy đọc từng yêu cầu cho mô hình. Nghe rồi tới đúng hình!', 'Rui reads out what the model needs. Listen, and go to the right picture!'),
    after: V('Yêu cầu nào cũng làm đúng.', 'Every request is met.'),
  }))),
  rv_s87b_ink1: riverside(mend({
    who: 'tripitaka', words: ['污染', '环保', '塑料', '扔'], trace: true, hide: true, next: 'rv_s87b_teach2',
    get only() { return { 污: PARTS.污, 环: PARTS.环, 塑: PARTS.塑, 扔: PARTS.扔 }; },
    holes: [
      { hz: '污染', at: 0, caption: V('ô nhiễm', 'pollution'), line: '污染' },
      { hz: '环保', at: 0, caption: V('bảo vệ môi trường', 'green'), line: '环保' },
      { hz: '塑料', at: 0, caption: V('nhựa', 'plastic'), line: '塑料' },
      { hz: '扔', at: 0, caption: V('vứt', 'to throw away'), line: '扔' },
    ],
    say: i => [V('Nước bắn ướt nhãn thùng! “Ô NHIỄM”: chữ đầu, 污.', 'The splash has soaked the labels! “POLLUTION”: the first character, 污.'), V('“BẢO VỆ MÔI TRƯỜNG”: chữ đầu, 环.', '“GREEN”: the first character, 环.'), V('“NHỰA”: chữ đầu, 塑.', '“PLASTIC”: the first character, 塑.'), V('“VỨT”: 扔.', '“TO THROW AWAY”: 扔.')][i],
    after: V('Nhãn khô ráo rồi. Còn chuyện tiết kiệm.', 'The labels are dry. Now about saving.'),
  })),
  rv_s87b_teach2: riverside(teach({
    who: 'tripitaka', next: 'rv_s87b_read',
    list: [
      { ch: '桶', word: '桶', only: PARTS.桶, say: V('木 gỗ có sẵn. Viết 甬 bên phải: 桶, cái THÙNG!', '木, wood, is there. Write 甬 on the right: 桶, a BUCKET or bin!'), does: alone('nlpail') },
      { ch: '约', word: '节约', only: PARTS.约, say: V('纟 sợi dây có sẵn. Viết 勺 bên phải: 约, buộc lại. 节 + 约: TIẾT KIỆM!', '纟, thread, is there. Write 勺 on the right: 约, to tie up. 节 + 约: to SAVE!'), does: alone('nlsave') },
      { ch: '浪', word: '浪费', only: PARTS.浪, say: V('氵 nước có sẵn. Viết 良 bên phải: 浪, sóng. 浪 + 费 tốn: LÃNG PHÍ!', '氵, water, is there. Write 良 on the right: 浪, a wave. 浪 + 费, to spend: to WASTE!'), does: alone('nlwaste') },
    ],
    after: V('节约 thì tốt, 浪费 thì đầy 桶.', 'To 节约 is good, and to 浪费 fills the 桶.'),
  })),
  rv_s87b_read: riverside(readTo({
    who: 'sandy', name: V('Sổ tay của mô hình', 'The notebook of the model'), label: GO, button: HERE, words: ['桶', '节约', '浪费'], row: SPOTS_B, next: 'rv_s87b_hear2',
    say: V('Sổ tay ghi ba việc. Đọc từng dòng: nó nói về hình nào?', 'The notebook lists three things to do. Read each one: which picture is it about?'),
    after: V('Ba việc, ba hình.', 'Three tasks, three pictures.'),
    notices: [
      { line: 'rv_s87_pail', words: ['桶'], need: 'pail', meant: LINE_B.pail, said: V('Đúng: giấy vào thùng! Dòng tiếp theo.', 'Right: paper into the bin! Next line.') },
      { line: 'rv_s87_save', words: ['节约'], need: 'save', meant: LINE_B.save, said: V('Đúng: khoá vòi nước lại! Còn một dòng.', 'Right: turn off the tap! One left.') },
      { line: 'rv_s87_waste', words: ['浪费'], need: 'waste', meant: LINE_B.waste, said: V('', '') },
    ],
  })),
  rv_s87b_hear2: riverside(heard(RANGER, hearFour({
    row: SPOTS_B, calls: SPOT_CALLS_B, next: 'rv_s87b_say', name: () => RANGER, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Người kiểm lâm nhắc ba điều ở trạm. Nghe rồi tới đúng hình!', 'The ranger repeats three rules of the station. Listen, and go to the right picture!'),
    after: V('Trạm kiểm lâm yên tâm hơn nhiều.', 'The ranger’s station feels much better.'),
  }))),
  rv_s87b_say: riverside(counted(() => { turnB = 0; }, errands(beside(askB), {
    who: 'wukong', words: ['塑料', '扔', '桶', '节约', '水', '要', '别', '浪费', '纸'], whole: true, next: 'rv_s87b_ink2',
    after: V('Chai vào thùng, vòi khoá lại, giấy còn nguyên.', 'The bottle is in the bin, the tap is shut, and the paper is safe.'), rounds: ASKS_B,
  }))),
  rv_s87b_ink2: riverside(mend({
    who: 'tripitaka', words: ['桶', '节约', '浪费', '塑料'], hide: true, next: 'rv_s87b_bins',
    get only() { return { 桶: PARTS.桶, 约: PARTS.约, 浪: PARTS.浪, 料: PARTS.料 }; },
    holes: [
      { hz: '桶', at: 0, caption: V('thùng', 'a bin'), line: '桶' },
      { hz: '节约', at: 1, caption: V('tiết kiệm', 'to save'), line: '节约' },
      { hz: '浪费', at: 0, caption: V('lãng phí', 'to waste'), line: '浪费' },
      { hz: '塑料', at: 1, caption: V('nhựa', 'plastic'), line: '塑料' },
    ],
    say: i => [V('Viết bảng treo trên thùng từ trí nhớ! “THÙNG”: 桶.', 'Write the signs for the bins from memory! “A BIN”: 桶.'), V('“TIẾT KIỆM”: chữ cuối, 约.', '“TO SAVE”: the last character, 约.'), V('“LÃNG PHÍ”: chữ đầu, 浪.', '“TO WASTE”: the first character, 浪.'), V('“NHỰA”: chữ cuối, 料.', '“PLASTIC”: the last character, 料.')][i],
    after: V('Bảng treo đủ cả. Giờ phân loại!', 'The signs are up. Now sort!'),
  })),
  rv_s87b_bins: riverside(heard(RUI, filling(BINS, SORTED, {
    label: V('Nghe rồi tìm đúng thùng', 'Listen and find the bin'), words: ['塑料', '扔', '环保'], next: 'rv_s87b_count', button: V('Bỏ vào đây', 'Put it here'), slip: 'gbbow',
    say: V('Bốn thùng trên mô hình. Nghe xem thứ gì cần bỏ, rồi chọn đúng thùng!', 'Four bins stand on the model. Listen for what must go, and choose the right one!'),
    oops: V('Bát Giới bỏ nhầm, cái thùng phì ra một cái nơ. Nghe lại nhé.', 'Pigsy puts it in the wrong one, and the bin spits out a bow. Listen again.'), after: V('Ba thứ về đúng chỗ. Mô hình sạch bong!', 'Three things, three right places. The model is spotless!'),
  }))),
  rv_s87b_count: riverside(ONCE),
  rv_s87b_pig: riverside(readable(lies({
    words: ['塑料', '节约', '扔', '浪费'], next: 'rv_s87b_end',
    say: V('Bát Giới làm thanh tra môi trường. Khớp thì tới 对, không khớp thì tới 不对!', 'Pigsy is the environment inspector. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới xin tái sử dụng cái bánh bao đã ăn. Không ai đồng ý.', 'Pigsy asks to reuse a bun he has eaten. Nobody agrees.'),
    rounds: [
      { line: lineOf('rv_s87_plastic'), honest: false, words: ['塑料'], no: V('Đây là vòi nước đang khoá, đâu có túi nhựa nào!', 'That is a tap being shut, and there is no plastic bag!'), scene: () => show('nlsave', 1.4, .1, .95) },
      { line: lineOf('rv_s87_save'), honest: true, words: ['节约'], no: V('Khoá vòi, còn một giọt: 节约用水 nói đúng!', 'The tap shut and one drop left: 节约用水 is true!'), scene: () => show('nlsave', 1.4, .1, .95) },
      { line: lineOf('rv_s87_throw'), honest: true, words: ['扔'], no: V('Cục giấy bay vào thùng: 把垃圾扔进桶里 nói đúng!', 'Rubbish flies into the bin: 把垃圾扔进桶里 is true!'), scene: () => show('nlthrow', 1.4, .1, .95) },
      { line: lineOf('rv_s87_waste'), honest: false, words: ['浪费'], no: V('Đây là người xách túi vải đi mua đồ, chẳng phí giờ nào!', 'That is somebody shopping with a cloth bag, and no time is wasted!'), scene: () => show('nleco', 1.4, .1, .95) },
    ],
  }))),
  rv_s87b_end: riverside({
    who: 'wukong', read: true, apart: true, next: 'rv_s87c_intro', watch: () => ROOM, card: () => wonCard(RIVER_B, g),
    enter: () => { show('nlcountonce', -2.3, -3.2, .95); ranger(-.1, -2.7, { r: .2, mood: 'cheer' }); rui(1.8, -2.6, { r: -.4, mood: 'cheer' }); place(4.9, .6); tomorrow(...RIVER_B); sfx.win(); },
    say: V('这些标签都分好了: thẻ đã phân loại xong. Sông vẫn cạn hơn hôm qua. Nghỉ ở đây hay đi tiếp?', '这些标签都分好了: the tags are all sorted. Yet the river is lower than yesterday. Rest here, or go on?'),
  }),
};

// ---- Chapter 87C: Two rising lines ----------------------------------------------------------------------------------------------------------
const FOUR_C: Row = {
  reduce: one(0, 'nlcheck', 'Soi từng dòng bằng kính lúp, gạch bỏ lỗi: 认真检查.', 'Going over a list with a magnifying glass, crossing out slips: 认真检查.', .9),
  lower: one(1, 'nlprice', 'Giá ¥90 bị gạch, còn ¥60, mũi tên xuống: 降低价格.', '¥90 struck out, ¥60 written, an arrow down: 降低价格.', .9),
  science: one(2, 'nlscience', 'Một người mặc áo trắng cầm bình thí nghiệm sủi bọt: 对科学感兴趣.', 'Somebody in a white coat with a fizzing flask: 对科学感兴趣.', .9),
  spare: spare(3),
};
const LINE_C = {
  reduce: V('认真检查可以减少错误: GIẢM lỗi.', '认真检查可以减少错误: FEWER mistakes.'),
  lower: V('公司决定降低产品价格: HẠ giá.', '公司决定降低产品价格: LOWER prices.'),
  science: V('他从小就对科学很感兴趣: KHOA HỌC.', '他从小就对科学很感兴趣: SCIENCE.'),
  away: V('我们应该尽量远离不健康的生活习惯: TRÁNH XA.', '我们应该尽量远离不健康的生活习惯: STAY AWAY.'),
  rise: V('今年来这里旅游的人增加了: TĂNG LÊN.', '今年来这里旅游的人增加了: MORE came.'),
  grow: V('这家公司的收入增长很快: TĂNG TRƯỞNG.', '这家公司的收入增长很快: it GROWS.'),
};
const CALLS_C: Call[] = [
  { need: 'science', words: ['科学'], short: 'rv_s87_science', full: 'rv_s87_science_not', meant: LINE_C.science },
  { need: 'reduce', words: ['减少'], short: 'rv_s87_reduce', full: 'rv_s87_reduce_not', meant: LINE_C.reduce },
  { need: 'lower', words: ['降低'], short: 'rv_s87_lower', full: 'rv_s87_lower_not', meant: LINE_C.lower },
];
const SPOTS_C: Row = {
  grow: one(0, 'nlincome', 'Bốn chồng xu cao dần, mũi tên đỏ đi lên: 收入增长很快.', 'Four stacks of coins, each taller, and a red arrow up: 收入增长很快.', .9),
  spare: spare(1),
  away: one(2, 'nlaway', 'Một người bước đi, bỏ lại cái màn hình đêm khuya bị gạch: 远离不健康的生活习惯.', 'Somebody walks away from a late-night screen, crossed out: 远离不健康的生活习惯.', .9),
  rise: one(3, 'nltourist', 'Đoàn du khách nối nhau tới làng: 旅游的人增加了.', 'A line of visitors arrives at the village: 旅游的人增加了.', .9),
};
const SPOT_CALLS_C: Call[] = [
  { need: 'rise', words: ['增加'], short: 'rv_s87_rise', full: 'rv_s87_rise_not', meant: LINE_C.rise },
  { need: 'away', words: ['远离'], short: 'rv_s87_away', full: 'rv_s87_away_not', meant: LINE_C.away },
  { need: 'grow', words: ['增长'], short: 'rv_s87_grow', full: 'rv_s87_grow_not', meant: LINE_C.grow },
];

let turnC = 0;
const askC = (): void => { ranger(-3.6, .2, { r: .4, mood: turnC === 0 ? 'wave' : '' }); show((['nlincome', 'nlcheck', 'nltags'] as const)[turnC] ?? 'nltags', 3.6, -.3, .7); };
const doC = acts(ranger, () => turnC, ['nlincome', 'nlcheck', 'nltags']);
const actC = (_: string[], right: boolean): void => { doC(right); if (right) turnC++; };
const ASKS_C: Errand[] = [
  { slots: [['标签的数量', '蛋糕的数量'], ['增加了', '睡着了'], ['很多', '很甜']], want: ['标签的数量', '增加了', '很多'], about: ['数量', '增加', '多'], line: lineOf('rv_s87_ask_more'), does: actC,
    say: V('Đọc đường đầu tiên của biểu đồ. Nói: SỐ LƯỢNG NHÃN ĐÃ TĂNG RẤT NHIỀU.', 'Read the first line of the chart. Say: THE NUMBER OF LABELS HAS GROWN A LOT.'), said: V('Đúng! Đường thứ hai thì đi xuống. Làm gì bây giờ?', 'Right! The other line goes down. What is to be done?'),
    gag: got => told(got.join(''), `${{ 标签的数量: 'Số nhãn', 蛋糕的数量: 'Số bánh ngọt' }[got[0]]} đã ${{ 增加了: 'tăng', 睡着了: 'ngủ' }[got[1]]} ${{ 很多: 'rất nhiều', 很甜: 'rất ngọt' }[got[2]]}.`, `The ${{ 标签的数量: 'number of labels', 蛋糕的数量: 'number of cakes' }[got[0]]} has ${{ 增加了: 'grown', 睡着了: 'slept' }[got[1]]} ${{ 很多: 'a lot', 很甜: 'very sweetly' }[got[2]]}.`, [
      V('Bát Giới đếm bánh, đếm đến đâu ăn đến đấy. NHÃN là 标签.', 'Pigsy counts the cakes and eats each one he counts. LABELS are 标签.'), V('Biểu đồ ngáy khò khò. TĂNG là 增加.', 'The chart snores. To GROW is 增加.'), V('Cả làng liếm thử biểu đồ. RẤT NHIỀU là 很多.', 'The village tries licking the chart. A LOT is 很多.')], got, ['标签的数量', '增加了', '很多']) },
  { slots: [['我们应该', '小狗应该'], ['减少', '增加'], ['没用的标签', '没用的帽子']], want: ['我们应该', '减少', '没用的标签'], about: ['应该', '减少', '用'], line: lineOf('rv_s87_ask_less'), does: actC,
    say: V('Đề xuất: CHÚNG TA NÊN BỚT NHỮNG CÁI NHÃN VÔ ÍCH.', 'Propose: WE SHOULD CUT DOWN ON USELESS LABELS.'), said: V('Đúng! Mấy chiếc thẻ rỗng rơi vào giỏ. Còn một câu.', 'Right! The empty tags drop into the basket. One more.'),
    gag: got => told(got.join(''), `${{ 我们应该: 'Chúng ta', 小狗应该: 'Chó con' }[got[0]]} nên ${{ 减少: 'bớt', 增加: 'thêm' }[got[1]]} ${{ 没用的标签: 'nhãn vô ích', 没用的帽子: 'mũ vô ích' }[got[2]]}.`, `${{ 我们应该: 'We', 小狗应该: 'The puppy' }[got[0]]} should ${{ 减少: 'cut down on', 增加: 'add more' }[got[1]]} useless ${{ 没用的标签: 'labels', 没用的帽子: 'hats' }[got[2]]}.`, [
      V('Chó con nhận việc, gặm sạch đống nhãn lẫn cả bản đồ. CHÚNG TA là 我们.', 'The puppy takes the job and chews the tags and the map too. WE is 我们.'), V('Thêm nữa thì sông đầy đến tận mái nhà! BỚT là 减少.', 'Add more and the tags reach the roofs! To CUT DOWN is 减少.'), V('Mấy cái mũ giận dỗi bỏ đi. NHÃN là 标签.', 'The hats walk off in a huff. A LABEL is 标签.')], got, ['我们应该', '减少', '没用的标签']) },
  { slots: [['请让标签', '请让鱼'], ['远离', '喝掉'], ['河水', '面条']], want: ['请让标签', '远离', '河水'], about: ['让', '远离', '河'], line: lineOf('rv_s87_ask_away'), does: actC,
    say: V('Dặn người treo thẻ: XIN ĐỂ NHÃN TRÁNH XA NƯỚC SÔNG.', 'Tell whoever hangs the tags: PLEASE KEEP THE LABELS AWAY FROM THE RIVER.'),
    gag: got => told(got.join(''), `Xin để ${{ 请让标签: 'nhãn', 请让鱼: 'cá' }[got[0]]} ${{ 远离: 'tránh xa', 喝掉: 'uống hết' }[got[1]]} ${{ 河水: 'nước sông', 面条: 'mì sợi' }[got[2]]}.`, `Please let the ${{ 请让标签: 'labels', 请让鱼: 'fish' }[got[0]]} ${{ 远离: 'keep away from', 喝掉: 'drink up' }[got[1]]} the ${{ 河水: 'river', 面条: 'noodles' }[got[2]]}.`, [
      V('Cá bị mời lên bờ, há miệng ngơ ngác. NHÃN là 标签.', 'The fish are asked to leave the river, and gape. LABELS are 标签.'), V('Cái nhãn uống cạn con sông, phình ra to tướng. TRÁNH XA là 远离.', 'A label drinks the river dry and swells up. To KEEP AWAY is 远离.'), V('Bát Giới bảo vệ bát mì bằng cả thân mình. NƯỚC SÔNG là 河水.', 'Pigsy guards his noodles with his whole body. RIVER WATER is 河水.')], got, ['请让标签', '远离', '河水']) },
];

/** Sentences about the records, with one word gone. */
const GAPS: Scene[] = [
  { strip: 'nlcheck', start: '认真检查可以□错误。', want: '减少', signs: ['科学', '减少', '增长'], line: 'rv_s87_reduce', words: ['减少'], about: V('Người cầm kính lúp soi danh sách.', 'Somebody goes over a list with a glass.'), said: V('Đúng: soi kỹ thì BỚT lỗi. Câu tiếp theo.', 'Right: looking closely means FEWER slips. Next one.'),
    oops: { 科学: ['nlscience', V('科学 là khoa học, một môn học chứ không phải việc làm cho lỗi!', '科学 is science, a subject, and nothing you do to a mistake!')], 增长: ['nlincome', V('增长 là tăng trưởng. Lỗi mà lớn như chồng xu thì ai soi!', '增长 is to grow. Who would check for mistakes to make them grow?')] } },
  { strip: 'nlprice', start: '公司决定□产品价格。', want: '降低', signs: ['远离', '降低', '科学'], line: 'rv_s87_lower', words: ['降低'], about: V('Giá cũ bị gạch, giá mới thấp hơn.', 'The old price is struck out, and the new one is lower.'), said: V('Đúng: HẠ giá! Câu tiếp theo.', 'Right: LOWER the price! Next one.'),
    oops: { 远离: ['nlaway', V('远离 là tránh xa. Công ty mà tránh xa giá thì bán cho ai?', '远离 is to stay away. A company that runs from its prices sells nothing!')], 科学: ['nlscience', V('科学 là khoa học, không làm được gì với cái giá!', '科学 is science, and does nothing to a price!')] } },
  { strip: 'nlaway', start: '我们应该尽量□不健康的生活习惯。', want: '远离', signs: ['增长', '远离', '降低'], line: 'rv_s87_away', words: ['远离'], about: V('Một người quay lưng bỏ đi khỏi màn hình khuya.', 'Somebody turns away from the late-night screen.'), said: V('Đúng: TRÁNH XA thói xấu. Câu tiếp theo.', 'Right: KEEP AWAY from bad habits. Next one.'),
    oops: { 增长: ['nlincome', V('增长 là tăng thêm. Thói xấu tăng thêm thì nguy to!', '增长 is to grow. Growing bad habits is the last thing you want!')], 降低: ['nlprice', V('降低 là hạ giá, hạ mức. Thói quen thì ta tránh xa, không hạ!', '降低 lowers a price or a level. A habit you keep away from!')] } },
  { strip: 'nltourist', start: '今年来这里旅游的人□了。', want: '增加', signs: ['降低', '科学', '增加'], line: 'rv_s87_rise', words: ['增加'], about: V('Du khách xếp hàng dài vào làng.', 'A long line of visitors comes into the village.'), said: V('Đúng: người ĐÔNG LÊN. Câu cuối.', 'Right: MORE people. Last one.'),
    oops: { 降低: ['nlprice', V('降低 nói về giá hay mức độ. Người thì không “hạ thấp”!', '降低 speaks of a price or a level. People are not lowered!')], 科学: ['nlscience', V('Nói người mà “科学了” thì chẳng ai hiểu được cả!', 'People who have “scienced” make no sense!')] } },
  { strip: 'nlincome', start: '这家公司的收入□很快。', want: '增长', signs: ['远离', '增长', '科学'], line: 'rv_s87_grow', words: ['增长'], about: V('Những chồng xu cao dần.', 'The stacks of coins get taller.'), said: V('', ''),
    oops: { 远离: ['nlaway', V('远离 là tránh xa. Tiền mà chạy đi xa thì buồn lắm!', '远离 is to keep away. Income that runs off is sad news!')], 科学: ['nlscience', V('科学 là khoa học, không tả được tiền lên xuống!', '科学 is science, and cannot tell how money goes!')] } },
];

const CHART = choose({
  name: RANGER, label: V('Biểu đồ nào đúng lời?', 'Which chart fits the words?'), button: V('Biểu đồ này', 'This chart'), next: 'rv_s87c_turn', line: 'rv_s87_more', over: 'nltags', found: 'nlupfit', key: 'rv_s87_more',
  say: V('Hai đại lượng, hai trục riêng: mực nước và số nhãn. Tìm biểu đồ khớp lời người kiểm lâm!', 'Two quantities, each on its own axis: the water and the labels. Find the chart that fits the ranger’s words!'),
  after: V('Nhãn tăng mà nước giảm: đây mới là chuyện đang xảy ra.', 'Labels up and water down: that is what is happening.'),
  boards: [
    { id: 'both', what: 'nlupboth', no: V('Cả hai cùng tăng. Nhưng lời nói là nước 越来越少 kia mà!', 'Both rise here. But the words say the water is 越来越少!') },
    { id: 'turned', what: 'nlupturned', no: V('Ngược rồi: nhãn giảm, nước tăng. Đọc kỹ tên trên mỗi trục!', 'The wrong way round: labels fall and water rises. Read the name over each axis!') },
    { id: 'fit', what: 'nlupfit' },
  ],
});
const TURN = choose({
  name: RUI, label: V('Đảo ngược thì biểu đồ nào?', 'And turned round, which chart?'), button: V('Biểu đồ này', 'This chart'), next: 'rv_s87c_pig', line: 'rv_s87_turn', over: 'nlmodel', found: 'nlbackfit', key: 'rv_s87_turn',
  say: V('Thử giải thích bằng cách đảo ngược: nếu nhãn ngày càng ÍT thì sao? Nghe rồi chọn.', 'Test the idea by turning it round: what if there were fewer and fewer labels? Listen, and choose.'),
  after: V('Đảo lại vẫn khớp: nhãn giảm thì nước lên. Cách giải thích đứng vững.', 'It holds the other way too: fewer labels, more water. The explanation stands.'),
  boards: [
    { id: 'fit', what: 'nlbackfit' },
    { id: 'turned', what: 'nlbackturned', no: V('Đây là chiều cũ: nhãn tăng, nước giảm. Ta đang hỏi chiều ngược lại!', 'That is the old way round: labels up, water down. The question is the other way!') },
    { id: 'both', what: 'nlbackboth', no: V('Cả hai cùng giảm: nhãn ít đi mà nước cũng ít đi. Không phải lời vừa nghe!', 'Both fall: fewer labels and less water too. That is not what you heard!') },
  ],
});

const THREE: Record<string, Step> = {
  rv_s87c_intro: riverside(halves(tell({
    who: 'villager', name: () => RANGER, line: () => 'rv_s87_compare', next: 'rv_s87c_teach1', watch: ROOM,
    enter: () => { fresh(); show('nlupfit', -2.3, -3.2, 1); ranger(.1, -2.6, { r: -.2, mood: 'wave' }); rui(1.8, -2.6, { r: -.4 }); place(4.9, .7); },
    text: () => V('Người kiểm lâm có hai bản ghi: mực nước sông và số thẻ tên. Đường nào đang lên, đường nào đang xuống?', 'The ranger has two records: the height of the river and the number of tags. Which line rises, and which one falls?'),
  }))),
  rv_s87c_teach1: riverside(teach({
    who: 'sandy', next: 'rv_s87c_signs',
    list: [
      { ch: '少', word: '减少', say: V('Ba chấm nhỏ và một nét xiên: 少, ít. 减 bớt + 少: GIẢM BỚT!', 'A few small dots and a slant: 少, few. 减, to take off, + 少: to REDUCE!'), does: alone('nlcheck') },
      { ch: '降', word: '降低', only: PARTS.降, say: V('阝 bên trái có sẵn. Viết phần bên phải: 降, đi xuống. 降 + 低 thấp: HẠ XUỐNG!', '阝 on the left is there. Write the right side: 降, to come down. 降 + 低, low: to LOWER!'), does: alone('nlprice') },
      { ch: '科', word: '科学', only: PARTS.科, say: V('禾 cây lúa có sẵn. Viết 斗 cái đấu: 科, môn, ngành. 科 + 学: KHOA HỌC!', '禾, grain, is there. Write 斗, a measure: 科, a branch. 科 + 学: SCIENCE!'), does: alone('nlscience') },
    ],
    after: V('科学 giúp ta biết cái gì 减少, cái gì 降低.', '科学 tells us what has 减少 and what has 降低.'),
  })),
  rv_s87c_signs: riverside(impostor({
    who: 'sandy', words: ['减少', '降低', '科学', '节约', '污染', '浪费'], next: 'rv_s87c_hear1',
    say: V('Gió lật nhãn biểu đồ, mỗi lượt sai một cái. Cái nào?', 'The wind has flipped the labels of the records, and each time one is wrong. Which one?'),
    after: V('Nhãn biểu đồ đúng hết. Giờ nghe nhé!', 'Every label is right. Now listen!'),
    rounds: [
      { said: V('Đúng! Giá bị hạ là 降低. Thêm lượt nữa.', 'Right! A price brought down: 降低. Once more.'), stands: [
        { hz: '减少', under: thing('nlcheck', .9), no: V('Lỗi bớt đi sau khi soi: 减少 đúng rồi.', 'Fewer slips after checking: 减少 is right.'), words: ['减少'] },
        { hz: '污染', under: thing('nlprice', .9), lies: true, truth: '降低', words: ['污染', '降低'] },
        { hz: '科学', under: thing('nlscience', .9), no: V('Bình thí nghiệm sủi bọt: 科学 đúng rồi.', 'A fizzing flask: 科学 is right.'), words: ['科学'] },
      ] },
      { said: V('Đúng! Làm thí nghiệm là 科学. Lượt cuối.', 'Right! Experiments are 科学. Last one.'), stands: [
        { hz: '降低', under: thing('nlprice', .9), no: V('¥90 xuống ¥60: 降低 đúng rồi.', '¥90 down to ¥60: 降低 is right.'), words: ['降低'] },
        { hz: '浪费', under: thing('nlscience', .9), lies: true, truth: '科学', words: ['浪费', '科学'] },
        { hz: '减少', under: thing('nlcheck', .9), no: V('Gạch bớt lỗi: 减少 đúng rồi.', 'Crossing off slips: 减少 is right.'), words: ['减少'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '节约', under: thing('nlcheck', .9), lies: true, truth: '减少', words: ['节约', '减少'] },
        { hz: '降低', under: thing('nlprice', .9), no: V('Mũi tên đi xuống: 降低 đúng rồi.', 'The arrow goes down: 降低 is right.'), words: ['降低'] },
        { hz: '科学', under: thing('nlscience', .9), no: V('Áo trắng và bình thuỷ tinh: 科学 đúng rồi.', 'A white coat and a flask: 科学 is right.'), words: ['科学'] },
      ] },
    ],
  })),
  rv_s87c_hear1: riverside(heard(RANGER, hearFour({
    row: FOUR_C, calls: CALLS_C, next: 'rv_s87c_ink1', name: () => RANGER, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Người kiểm lâm đọc các ghi chép. Nghe rồi tới đúng hình!', 'The ranger reads from the records. Listen, and go to the right picture!'),
    after: V('Ba ghi chép, ba hình, khớp cả.', 'Three records, three pictures, all matched.'),
  }))),
  rv_s87c_ink1: riverside(mend({
    who: 'tripitaka', words: ['减少', '降低', '科学'], trace: true, hide: true, next: 'rv_s87c_teach2',
    get only() { return { 降: PARTS.降, 科: PARTS.科 }; },
    holes: [
      { hz: '减少', at: 1, caption: V('giảm bớt', 'to reduce'), line: '减少' },
      { hz: '降低', at: 0, caption: V('hạ xuống', 'to lower'), line: '降低' },
      { hz: '科学', at: 0, caption: V('khoa học', 'science'), line: '科学' },
    ],
    say: i => [V('Mưa làm nhoè trang ghi! “GIẢM BỚT”: chữ cuối, 少.', 'The rain has blurred the page! “TO REDUCE”: the last character, 少.'), V('“HẠ XUỐNG”: chữ đầu, 降.', '“TO LOWER”: the first character, 降.'), V('“KHOA HỌC”: chữ đầu, 科.', '“SCIENCE”: the first character, 科.')][i],
    after: V('Trang ghi rõ rồi. Còn ba từ nữa cho biểu đồ.', 'The page is clear. Three more words for the charts.'),
  })),
  rv_s87c_teach2: riverside(teach({
    who: 'tripitaka', next: 'rv_s87c_read',
    list: [
      { ch: '远', word: '远离', only: PARTS.远, say: V('辶 bước đi có sẵn. Viết 元 ở trong: 远, xa. 远 + 离 rời: TRÁNH XA!', '辶, walking, is there. Write 元 inside: 远, far. 远 + 离, to leave: to KEEP AWAY!'), does: alone('nlaway') },
      { ch: '增', word: '增加', only: PARTS.增, say: V('土 đất có sẵn. Viết 曾 bên phải: 增, đắp thêm. 增 + 加: TĂNG THÊM!', '土, earth, is there. Write 曾 on the right: 增, to heap up. 增 + 加: to INCREASE!'), does: alone('nltourist') },
      { ch: '长', word: '增长', say: V('Mái tóc dài thành chữ: 长, lớn lên. 增 + 长: TĂNG TRƯỞNG!', 'Long hair made a character: 长, to grow. 增 + 长: GROWTH!'), does: alone('nlincome') },
    ],
    after: V('远离 thói xấu, thì sức khoẻ 增加 và 增长.', '远离 bad habits, and your health will 增加 and 增长.'),
  })),
  rv_s87c_read: riverside(readTo({
    who: 'sandy', name: V('Lời ghi bên lề biểu đồ', 'Notes beside the chart'), label: GO, button: HERE, words: ['远离', '增加', '增长'], row: SPOTS_C, next: 'rv_s87c_hear2',
    say: V('Bên lề biểu đồ có ba lời ghi. Đọc từng câu: nó nói về hình nào?', 'Three notes are written beside the chart. Read each one: which picture is it about?'),
    after: V('Ba lời ghi về đúng chỗ.', 'All three notes are placed.'),
    notices: [
      { line: 'rv_s87_away', words: ['远离'], need: 'away', meant: LINE_C.away, said: V('Đúng: tránh xa màn hình khuya! Câu tiếp theo.', 'Right: away from the late-night screen! Next note.') },
      { line: 'rv_s87_rise', words: ['增加'], need: 'rise', meant: LINE_C.rise, said: V('Đúng: khách đông lên! Còn một câu.', 'Right: more visitors! One left.') },
      { line: 'rv_s87_grow', words: ['增长'], need: 'grow', meant: LINE_C.grow, said: V('', '') },
    ],
  })),
  rv_s87c_hear2: riverside(heard(RUI, hearFour({
    row: SPOTS_C, calls: SPOT_CALLS_C, next: 'rv_s87c_say', name: () => RUI, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Tiểu Thụy đọc to phần còn lại của bản ghi. Nghe rồi tới đúng hình!', 'Rui reads the rest of the record aloud. Listen, and go to the right picture!'),
    after: V('Ghi chép nào cũng có hình của nó.', 'Every entry has its picture.'),
  }))),
  rv_s87c_say: riverside(counted(() => { turnC = 0; }, errands(beside(askC), {
    who: 'wukong', words: ['数量', '增加', '多', '应该', '减少', '用', '让', '远离', '河'], whole: true, next: 'rv_s87c_ink2',
    after: V('Đã đọc đường lên, đã đề xuất, đã dặn dò.', 'The rising line is read, the plan is made, and the warning is given.'), rounds: ASKS_C,
  }))),
  rv_s87c_ink2: riverside(mend({
    who: 'tripitaka', words: ['远离', '增加', '增长', '降低'], hide: true, next: 'rv_s87c_gaps',
    get only() { return { 远: PARTS.远, 加: PARTS.加, 低: PARTS.低 }; },
    holes: [
      { hz: '远离', at: 0, caption: V('tránh xa', 'to keep away'), line: '远离' },
      { hz: '增加', at: 1, caption: V('tăng thêm', 'to increase'), line: '增加' },
      { hz: '增长', at: 1, caption: V('tăng trưởng', 'to grow'), line: '增长' },
      { hz: '降低', at: 1, caption: V('hạ xuống', 'to lower'), line: '降低' },
    ],
    say: i => [V('Viết tiêu đề biểu đồ từ trí nhớ! “TRÁNH XA”: chữ đầu, 远.', 'Write the headings of the chart from memory! “TO KEEP AWAY”: the first character, 远.'), V('“TĂNG THÊM”: chữ cuối, 加.', '“TO INCREASE”: the last character, 加.'), V('“TĂNG TRƯỞNG”: chữ cuối, 长.', '“TO GROW”: the last character, 长.'), V('“HẠ XUỐNG”: chữ cuối, 低.', '“TO LOWER”: the last character, 低.')][i],
    after: V('Tiêu đề đủ rồi. Vài dòng kết luận còn thủng.', 'The headings are done. A few conclusions still have holes.'),
  })),
  rv_s87c_gaps: riverside(finishing(GAPS, {
    who: 'sandy', name: () => V('Kết luận bị thủng', 'Conclusions with holes'), label: V('Chữ nào còn thiếu?', 'Which word is missing?'), words: ['减少', '降低', '远离', '增加', '增长'], next: 'rv_s87c_chart', ask: V('Chọn chữ còn thiếu!', 'Choose the missing word!'), size: .95, from: .45,
    after: V('Kết luận lành lặn. Giờ so hai đường biểu đồ!', 'The conclusions are whole. Now compare the two lines!'),
  })),
  rv_s87c_chart: riverside(CHART),
  rv_s87c_turn: riverside(TURN),
  rv_s87c_pig: riverside(readable(lies({
    words: ['减少', '科学', '增加', '远离'], next: 'rv_s87c_warn',
    say: V('Bát Giới đọc số liệu. Khớp thì tới 对, không khớp thì tới 不对!', 'Pigsy reads out the figures. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới bảo biểu đồ nào cũng hình cái bánh. Không phải.', 'Pigsy says every chart is shaped like a bun. It is not.'),
    rounds: [
      { line: lineOf('rv_s87_reduce'), honest: true, words: ['减少'], no: V('Soi kỹ danh sách, lỗi bớt: 减少错误 nói đúng!', 'A list checked closely, fewer slips: 减少错误 is true!'), scene: () => show('nlcheck', 1.4, .1, .95) },
      { line: lineOf('rv_s87_science'), honest: false, words: ['科学'], no: V('Đây là bảng giá hạ, đâu có khoa học nào!', 'That is a price coming down, and there is no science in it!'), scene: () => show('nlprice', 1.4, .1, .95) },
      { line: lineOf('rv_s87_rise'), honest: false, words: ['增加'], no: V('Đây là người bỏ đi khỏi màn hình khuya, đâu có du khách!', 'That is somebody leaving a late screen, and there are no visitors!'), scene: () => show('nlaway', 1.4, .1, .95) },
      { line: lineOf('rv_s87_away'), honest: true, words: ['远离'], no: V('Quay lưng bỏ đi khỏi thói xấu: 远离 nói đúng!', 'Walking away from a bad habit: 远离 is true!'), scene: () => show('nlaway', 1.4, .1, .95) },
    ],
  }))),
  rv_s87c_warn: riverside(halves(tell({
    who: 'villager', name: () => RANGER, line: () => 'rv_s87_fire', next: 'rv_s87c_film', watch: ROOM,
    enter: () => { fresh(); show('nlwarn', -2.3, -3.2, 1.1); ranger(.1, -2.6, { r: -.2 }); rui(1.8, -2.6, { r: -.4 }); place(4.9, .7); },
    text: () => V('Một chiếc thẻ nổi lên, in đậm lời cảnh báo: đèn lồng của làng bị gọi là đám cháy.', 'One tag floats up with a warning in bold print: it calls the lantern display of the village a fire.'),
  }))),
  rv_s87c_film: riverside(halves(tell({
    who: 'villager', name: () => RADIO, line: () => 'rv_s87_radio', next: 'rv_s87c_end', watch: ROOM,
    enter: () => { fresh(); show('nlradio', -2.3, -3.2, 1.1); ranger(.1, -2.6, { r: -.2, mood: 'wave' }); rui(1.8, -2.6, { r: -.4 }); place(4.9, .7); },
    text: () => V('Đài phát thanh chen ngang bản tin.', 'The radio breaks into the report.'),
  }))),
  rv_s87c_end: riverside({
    who: 'wukong', read: true, apart: true, next: 'rv_s88a_intro', watch: () => ROOM, card: () => wonCard(RIVER_C, g),
    buttons: () => [{ text: V('Chơi lại chặng này', 'Play this stage again'), key: 'N', press: () => to('rv_s87a_intro') }],
    enter: () => { show('nlwarn', -2.4, -3.4, .95); ranger(-.1, -2.7, { r: .2 }); rui(1.8, -2.6, { r: -.4 }); place(4.9, .6); tomorrow(...RIVER_C); sfx.win(); },
    say: V('两张记录都比较好了: hai bản ghi đã so xong. Nhưng lời cảnh báo kia, ai in ra? Chơi lại chặng này, hay nghỉ ở đây?', '两张记录都比较好了: both records have been compared. But who printed that warning? Play this stage again, or rest here?'),
  }),
};

for (const [steps, from] of [[ONE, 'rv_s87a_intro'], [TWO, 'rv_s87b_intro'], [THREE, 'rv_s87c_intro']] as const) onMeadow(steps, from, V('Dòng sông đầy nhãn', 'A river of labels'));
