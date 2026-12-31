// The First Driver's Kitchen (design/stage-26-plan.md): Stage 26, in Land 2 (HSK 2).
// Chapter 26A gives one woman her two names and rebuilds the kitchen from what is remembered. Chapter 26B tells the two 过 apart: a ride that is over, and a day that is being spent.
// Chapter 26C reads the delivery book, and takes home the driver who took everybody else home.
import { say, sfx } from '../audio';
import { lineOf } from '../content/content';
import type { Both } from '../game/types';
import { PARTS, wonCard } from '../play/cards';
import { fresh, poof } from '../play/feedback';
import { readable } from '../play/listen';
import { hour, onMeadow, place } from '../play/meadow/life';
import { tomorrow } from '../play/meadow/support';
import { later } from '../play/meadow/timers';
import { mend } from '../play/mend';
import { order as errands, type Errand } from '../play/order';
import { V, g, to, type Step } from '../play/play';
import { put, shine, show, thing } from '../play/props';
import { type Call, type Row } from '../play/rows';
import { halves } from '../play/text';
import { ROOM } from '../play/views';
import type { KitchenProp } from '../world/kitchen';
import { clearCloth, scenery, type Guest } from '../world/picnic';
import { gaps, impostor, lies, teach } from './feast';
import { at, beside } from './lost';
import { tell } from './picnic';
import { hearFour } from './stop';

/** 过 guò, to spend a day (hsk2_0047). 过 alone is guo, have done before (hsk2_0046): the same character, and another word. */
export const SPEND = '过:hsk2_0047';
/** The new words of the three chapters (20 HSK 2 entries). */
export const KITCHEN_A = ['奶奶', '爷爷', '妻子', '丈夫', '从小', '小时候', '记得', '忘'];
export const KITCHEN_B = ['生日', '过年', '快乐', '过', SPEND, '次'];
export const KITCHEN_C = ['经常', '有时候', '每', '周', '送', '事情'];

const AN = V('An An', 'An'), GRANDPA = V('Ông của An An', 'An’s grandfather'), GRANNY = V('Bà lái xe đầu tiên', 'The first driver'), SOMEBODY = V('Giọng ai đó', 'Somebody’s voice');
/** In the kitchen. street: how much of the road outside the window is remembered, 0 to 3. */
const inside = (street: number, s: Step): Step => { const { enter } = s; return at('kitchen')(Object.assign(s, { enter: () => { hour(.26); scenery.unfold = street; enter?.(); } })); };
const it = (x: number, z: number, more: Partial<Guest> = {}): void => put('eater', x, z, { wears: 'new', ...more });
const an = (x: number, z: number, more: Partial<Guest> = {}): void => put('an', x, z, more);
const grandpa = (x: number, z: number, more: Partial<Guest> = {}): void => put('grandpa', x, z, more);
const granny = (x: number, z: number, more: Partial<Guest> = {}): void => put('granny', x, z, more);
/** Shows one new word, large, while it is taught. */
const scene = (what: KitchenProp) => (): void => { clearCloth(); show(what, 0, -2, 1.05); shine(); };
/** One of four photographs in a row. */
const one = (i: number, what: KitchenProp, vi: string, en: string): Row[string] => ({ x: [-4.2, -1.4, 1.4, 4.2][i], put: x => show(what, x, .1, .95), is: V(vi, en) });
/** What a wrong order says, word for word, and what comes of it: the first wrong word decides. */
const told = (vi: string, en: string, off: Both[], got: string[], want: string[]): Both => { const why = off[got.findIndex((x, i) => x !== want[i])]; return V(`${got.join('')}: “${vi}” ${why.vi}`, `${got.join('')}: “${en}” ${why.en}`); };
/** Starts a step's own count of rounds again whenever the step begins. */
const counted = (reset: () => void, s: Step): Step => { const { enter } = s; return Object.assign(s, { enter: () => { reset(); enter?.(); } }); };
/** What comes of an order: a photograph or a thing, and An beside it. */
const shows = (what: KitchenProp, right: boolean): void => { clearCloth(); show(what, .9, .1, 1.1); an(-1.4, .4, { r: .4, mood: right ? 'cheer' : 'sad' }); poof(right); };
const pig = (what: KitchenProp) => (): void => show(what, .95, -.1, .9); // clear of the 不对 board
const HEAR = { button: V('Tấm ảnh này', 'This photograph'), next1: V('Đúng tấm ảnh đó! Nghe tiếp.', 'That is the one! Listen again.') };

// ---- Chapter 26A: Two names for one person --------------------------------------------------------------------------------------------
const FAMILY: Row = {
  husb: one(0, 'knhusb', 'Bà đội mũ lái xe đang nói về ông: 丈夫.', 'The woman in the driver’s cap speaks of him: 丈夫.'),
  gran: one(1, 'kngran', 'An An đang nói về bà: 奶奶.', 'An speaks of the woman: 奶奶.'),
  pa: one(2, 'knpa', 'An An đang nói về ông: 爷爷.', 'An speaks of the man: 爷爷.'),
  wife: one(3, 'knwife', 'Ông đang nói về bà: 妻子.', 'The old man speaks of her: 妻子.'),
};
const FAMILY_CALLS: Call[] = [
  { need: 'pa', words: ['爷爷'], short: 'gk_pa', full: 'gk_pa_not', meant: V('爷爷在看书: ÔNG NỘI đang đọc sách. Ai gọi ông là ông nội?', '爷爷在看书: GRANDPA is reading. Who calls him Grandpa?') },
  { need: 'wife', words: ['妻子'], short: 'gk_wife', full: 'gk_wife_not', meant: V('这是我的妻子: đây là VỢ tôi. Vậy ai đang nói?', '这是我的妻子: this is my WIFE. So who is speaking?') },
  { need: 'gran', words: ['奶奶'], short: 'gk_gran', full: 'gk_gran_not', meant: V('奶奶在做饭: BÀ NỘI đang nấu cơm. Ai gọi bà là bà nội?', '奶奶在做饭: GRANDMA is cooking. Who calls her Grandma?') },
  { need: 'husb', words: ['丈夫'], short: 'gk_husband', full: 'gk_husband_not', meant: V('这是我的丈夫: đây là CHỒNG tôi. Vậy ai đang nói?', '这是我的丈夫: this is my HUSBAND. So who is speaking?') },
];
const MEMORIES: Row = {
  recall: one(0, 'knrecall', 'Trong đầu ông có khuôn mặt bà rõ ràng: 记得.', 'Her face is clear in his thoughts: 记得.'),
  small: one(1, 'knsmall', 'Một cô bé đứng trước ngôi nhà ngày xưa: 小时候.', 'A little girl by the old house: 小时候.'),
  forget: one(2, 'knforget', 'Trong đầu ông chỉ có dấu hỏi: 忘了.', 'Nothing but a question mark in his thoughts: 忘了.'),
  grow: one(3, 'kngrow', 'Bé, lớn, lớn nữa, lúc nào cũng có xe: 从小.', 'Small, bigger, grown up, and always a bus: 从小.'),
};
const MEMORY_CALLS: Call[] = [
  { need: 'small', words: ['小时候'], short: 'gk_small', full: 'gk_small_not', meant: V('我小时候住在这儿: HỒI NHỎ mình sống ở đây.', '我小时候住在这儿: I lived here WHEN I WAS LITTLE.') },
  { need: 'forget', words: ['忘'], short: 'gk_forget', full: 'gk_forget_not', meant: V('我忘了: ông QUÊN rồi.', '我忘了: he FORGOT.') },
  { need: 'grow', words: ['从小'], short: 'gk_grow', full: 'gk_grow_not', meant: V('我从小喜欢车: thích xe TỪ NHỎ tới giờ.', '我从小喜欢车: fond of buses SINCE childhood, and still.') },
  { need: 'recall', words: ['记得'], short: 'gk_recall', full: 'gk_recall_not', meant: V('我记得她: ông NHỚ bà ấy.', '我记得她: he REMEMBERS her.') },
];

let turnA = 0;
const askFamily = (): void => { an(-3.5, .2, { r: .4 }); grandpa(3.5, .1, { r: -.4 }); };
const familyAct = (_: string[], right: boolean): void => { shows(right ? (['kngran', 'knwife', 'knsmall'] as const)[turnA] : 'knforget', right); if (right) { turnA++; scenery.unfold = Math.min(3, 1 + turnA * .5); } };
const NAMES_OF: Errand[] = [
  { slots: [['她', '他'], ['是你的', '是我的'], ['奶奶', '妻子']], want: ['她', '是你的', '奶奶'], about: ['她', '你', '奶奶'], line: lineOf('gk_your_gran'), does: familyAct,
    say: V('Người đội mũ trong ảnh là ai? Nói với An An: BÀ ẤY LÀ BÀ NỘI CỦA BẠN!', 'Who is the one in the cap? Tell An: SHE IS YOUR GRANDMOTHER!'), said: V('An An ghim bong bóng 奶奶 lên ảnh. Giờ tới lượt ông.', 'An pins the bubble 奶奶 to the photograph. Now for her grandfather.'),
    gag: got => told(`${{ 她: 'Bà ấy', 他: 'Ông ấy' }[got[0]]} là ${{ 奶奶: 'bà nội', 妻子: 'vợ' }[got[2]]} của ${{ 是你的: 'bạn', 是我的: 'tôi' }[got[1]]}.`, `${{ 她: 'She', 他: 'He' }[got[0]]} is ${{ 是你的: 'your', 是我的: 'my' }[got[1]]} ${{ 奶奶: 'grandmother', 妻子: 'wife' }[got[2]]}.`, [
      V('Bát Giới liền đội mũ, tự nhận là người trong ảnh. 她 mới là bà ấy!', 'So Pigsy puts on the cap and poses for the picture. 她 is she!'), V('Từ bao giờ thế? Đây là bà của An An: 你的!', 'Since when? She belongs to An: 你的!'), V('An An còn bé tí, lấy đâu ra vợ! Với cô ấy, đó là 奶奶.', 'An is a schoolgirl, she has no wife! To her, this is 奶奶.')], got, ['她', '是你的', '奶奶']) },
  { slots: [['她', '我'], ['是你的', '是他的'], ['妻子', '丈夫']], want: ['她', '是他的', '妻子'], about: ['她', '他', '妻子'], line: lineOf('gk_his_wife'), does: familyAct,
    say: V('Vẫn tấm ảnh ấy, giờ nhìn từ chỗ ông. Nói với An An: BÀ ẤY LÀ VỢ CỦA ÔNG ẤY!', 'The same photograph, seen from where he stands. Tell An: SHE IS HIS WIFE!'), said: V('Một người, hai cái tên! Giờ dựng lại căn bếp ngày xưa.', 'One woman, two names! Now rebuild the old kitchen.'),
    gag: got => told(`${{ 她: 'Bà ấy', 我: 'Tôi' }[got[0]]} là ${{ 妻子: 'vợ', 丈夫: 'chồng' }[got[2]]} của ${{ 是你的: 'bạn', 是他的: 'ông ấy' }[got[1]]}.`, `${{ 她: 'She is', 我: 'I am' }[got[0]]} ${{ 是你的: 'your', 是他的: 'his' }[got[1]]} ${{ 妻子: 'wife', 丈夫: 'husband' }[got[2]]}.`, [
      V('Ông lùi lại ba bước: “Tôi có vợ rồi!” Ta đang nói về 她.', 'He takes three steps back: “I am married already!” This is about 她.'), V('An An lắc đầu quầy quậy. Của ÔNG ẤY là 他的.', 'An shakes her head very hard. HIS is 他的.'), V('Bà mà là chồng, thì ông là gì? Người vợ là 妻子.', 'If she is the husband, what is he? A wife is 妻子.')], got, ['她', '是他的', '妻子']) },
  { slots: [['小时候', '明天'], ['我住在', '我不住在'], ['这儿', '学校']], want: ['小时候', '我住在', '这儿'], about: ['小时候', '住', '这儿'], line: lineOf('gk_lived'), does: familyAct,
    say: V('An An chạm vào vạch đo chiều cao trên cánh cửa bếp: HỒI NHỎ, MÌNH SỐNG Ở ĐÂY!', 'An touches the marks of her height on the kitchen door: WHEN I WAS LITTLE, I LIVED HERE!'),
    gag: got => told(`${{ 小时候: 'Hồi nhỏ', 明天: 'Ngày mai' }[got[0]]} mình ${{ 我住在: 'sống', 我不住在: 'không sống' }[got[1]]} ở ${{ 这儿: 'đây', 学校: 'trường' }[got[2]]}.`, `${got[0] === '小时候' ? `When I was little, I ${{ 我住在: 'lived', 我不住在: 'did not live' }[got[1]]}` : `Tomorrow I ${{ 我住在: 'will live', 我不住在: 'will not live' }[got[1]]}`} ${{ 这儿: 'here', 学校: 'at school' }[got[2]]}.`, [
      V('Bát Giới dọn giường cho ngày mai. Nhưng vạch trên cửa là chuyện HỒI NHỎ!', 'Pigsy makes up a bed for tomorrow. But the marks on the door are from when she was LITTLE!'), V('Thế ai đã vẽ mấy vạch chiều cao này? An An có sống ở đây mà!', 'Then whose height is this on the door? An did live here!'), V('Ngủ trên bảng đen à? Cánh cửa bếp thì ở 这儿, ngay đây.', 'Asleep on a blackboard? The kitchen door is 这儿, right here.')], got, ['小时候', '我住在', '这儿']) },
];

const ONE: Record<string, Step> = {
  ga_intro: inside(1, halves(tell({
    who: 'villager', name: () => GRANDPA, line: () => 'gk_wife', next: 'ga_teach1', watch: ROOM,
    enter: () => { fresh(); show('kngran', -2.3, -3.5, .85); grandpa(-.75, -2.9, { r: -.2, mood: 'wave' }); an(.8, -2.6, { r: -.3 }); it(2.2, -2.5, { r: -.5 }); place(4.9, .7); },
    text: () => V('An An gọi người lái xe trong ảnh là bà nội. Ông lại gọi bằng tên khác! Ông dọn một chỗ cho ông lão, một chỗ cho bác khuân vác. Tô lớn nhất thì ông đặt lên bậu cửa sổ, quay ra đường.', 'An calls the driver in the picture Grandma. Her grandfather has another name for her! He lays a place for the old villager and one for the porter. The largest bowl goes on the windowsill, facing the street.'),
  }))),
  ga_teach1: inside(1, teach({
    who: 'sandy', next: 'ga_signs1',
    list: [
      { ch: '奶', word: '奶奶', say: V('女 bên trái, 乃 bên phải. Nói hai lần: 奶奶, BÀ NỘI!', '女 on the left, 乃 on the right. Say it twice: 奶奶, GRANDMA!'), does: scene('kngran') },
      { ch: '爷', word: '爷爷', say: V('父 người cha ở trên. Nói hai lần: 爷爷, ÔNG NỘI!', '父, a father, on top. Say it twice: 爷爷, GRANDPA!'), does: scene('knpa') },
      { ch: '妻', word: '妻子', say: V('Có 女 ở dưới: 妻子, người VỢ!', '女 at the bottom: 妻子, a WIFE!'), does: scene('knwife') },
      { ch: '丈', word: '丈夫', say: V('Ba nét thôi: 丈.', 'Only three strokes: 丈.'), does: scene('knhusb') },
      { ch: '夫', word: '丈夫', say: V('Người 大 cài thêm một chiếc trâm: 丈夫, người CHỒNG!', 'A person 大 with a hairpin: 丈夫, a HUSBAND!'), does: scene('knhusb') },
    ],
    after: V('奶奶 là bà nội, 爷爷 là ông nội, 妻子 là vợ, 丈夫 là chồng. Gọi thế nào là tùy AI nói!', '奶奶 is Grandma, 爷爷 Grandpa, 妻子 a wife, 丈夫 a husband. The name depends on WHO is speaking!'),
  })),
  ga_signs1: inside(1, impostor({
    who: 'sandy', words: ['奶奶', '爷爷', '妻子', '丈夫'], next: 'ga_hear1',
    say: V('Người ở góc dưới đang nói về người trong bong bóng. Tên nào bị treo nhầm?', 'The one in the lower corner speaks of the one in the bubble. Which name is wrong?'),
    after: V('Cùng một người mà mỗi người gọi một khác! Giờ cất biển, chỉ nghe thôi.', 'One person, and everybody calls them something else! Now the signs go, and you listen.'),
    rounds: [
      { said: V('Đúng! Ông gọi bà là 妻子. Thêm lượt nữa.', 'Right! He calls her 妻子. Once more.'), stands: [
        { hz: '奶奶', under: thing('kngran', .95), no: V('An An nói về bà mình: 奶奶 đúng rồi.', 'An speaks of her grandmother: 奶奶 is right.'), words: ['奶奶'] },
        { hz: '奶奶', under: thing('knwife', .95), lies: true, truth: '妻子', words: ['奶奶', '妻子'] },
        { hz: '爷爷', under: thing('knpa', .95), no: V('An An nói về ông mình: 爷爷 đúng rồi.', 'An speaks of her grandfather: 爷爷 is right.'), words: ['爷爷'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '丈夫', under: thing('knpa', .95), lies: true, truth: '爷爷', words: ['丈夫', '爷爷'] },
        { hz: '妻子', under: thing('knwife', .95), no: V('Ông nói về vợ mình: 妻子 đúng rồi.', 'He speaks of his wife: 妻子 is right.'), words: ['妻子'] },
        { hz: '丈夫', under: thing('knhusb', .95), no: V('Bà nói về chồng mình: 丈夫 đúng rồi.', 'She speaks of her husband: 丈夫 is right.'), words: ['丈夫'] },
      ] },
    ],
  })),
  ga_hear1: inside(1, hearFour({
    ...HEAR, row: FAMILY, calls: FAMILY_CALLS, next: 'ga_ink1', name: () => SOMEBODY, stand: () => {}, label: V('Nghe xem AI đang nói', 'Hear WHO is speaking'),
    say: V('Nghe cách gọi, đoán ra người nói. Rồi tới tấm ảnh có người ấy ở góc dưới!', 'The name tells you who is speaking. Go to the photograph with that person in the lower corner!'),
    after: V('Chỉ nghe một cái tên mà bạn biết ngay ai đang nói!', 'One name, and you know who is speaking!'),
  })),
  ga_ink1: inside(1, mend({
    who: 'tripitaka', words: ['奶奶', '爷爷', '妻子', '丈夫'], trace: true, hide: true, next: 'ga_teach2',
    get only() { return { 奶: PARTS.奶, ...gaps({ 爷: [4, 5], 妻: [5, 6, 7], 夫: [1, 2, 3] }) }; },
    holes: [
      { hz: '奶奶', at: 1, caption: V('bà nội', 'grandmother'), line: '奶奶' },
      { hz: '爷爷', at: 1, caption: V('ông nội', 'grandfather'), line: '爷爷' },
      { hz: '妻子', at: 0, caption: V('vợ', 'wife'), line: '妻子' },
      { hz: '丈夫', at: 1, caption: V('chồng', 'husband'), line: '丈夫' },
    ],
    say: i => [V('Hơi nồi canh làm nhòe mặt sau tấm ảnh! “Bà nội”: phần 乃 của 奶.', 'Steam from the pot smudged the back of the photograph! “Grandmother”: the 乃 of 奶.'), V('“Ông nội”: 爷.', '“Grandfather”: 爷.'), V('“Vợ”: 妻.', '“Wife”: 妻.'), V('“Chồng”: 夫.', '“Husband”: 夫.')][i],
    after: V('Bốn cái tên đã về chỗ. Ngoài cửa sổ, một ngôi nhà nữa mở ra!', 'All four names are back. Outside the window, one more house unfolds!'),
  })),
  ga_teach2: inside(2, teach({
    who: 'tripitaka', next: 'ga_signs2',
    list: [
      { ch: '从', word: '从小', say: V('Hai người 人 nối bước: 从, từ. 从小, TỪ NHỎ!', 'Two people 人, one behind the other: 从, from. 从小, SINCE childhood!'), does: scene('kngrow') },
      { ch: '候', word: '小时候', only: PARTS.候, say: V('Viết phần 矢 của 候: 小时候, HỒI NHỎ!', 'Write the 矢 of 候: 小时候, WHEN one was LITTLE!'), does: scene('knsmall') },
      { ch: '记', word: '记得', say: V('讠 lời nói + 己: ghi lại lời, 记得, NHỚ!', '讠 speech + 己: to note it down, 记得, to REMEMBER!'), does: scene('knrecall') },
      { ch: '忘', word: '忘', say: V('亡 mất, ở trên 心 trái tim: QUÊN!', '亡, lost, above 心, the heart: to FORGET!'), does: scene('knforget') },
    ],
    after: V('从小 là từ nhỏ tới giờ, 小时候 là hồi nhỏ, 记得 là nhớ, 忘 là quên.', '从小 is since childhood, 小时候 when one was little, 记得 to remember, 忘 to forget.'),
  })),
  ga_signs2: inside(2, impostor({
    who: 'sandy', words: ['从小', '小时候', '记得', '忘'], next: 'ga_hear2',
    say: V('Ba kỷ niệm, một cái tên sai. Tấm nào?', 'Three memories, and one wrong name. Which one?'),
    after: V('Kỷ niệm nào tên nấy! Giờ nghe họ kể.', 'Every memory has its name! Now listen to them tell it.'),
    rounds: [
      { said: V('Đúng! Trong đầu ông chỉ có dấu hỏi: 忘. Thêm lượt nữa.', 'Right! Only a question mark in his thoughts: 忘. Once more.'), stands: [
        { hz: '记得', under: thing('knforget', .95), lies: true, truth: '忘', words: ['记得', '忘'] },
        { hz: '从小', under: thing('kngrow', .95), no: V('Từ bé tới lớn đều có xe: 从小 đúng rồi.', 'A bus from childhood on: 从小 is right.'), words: ['从小'] },
        { hz: '记得', under: thing('knrecall', .95), no: V('Khuôn mặt bà hiện rõ: 记得 đúng rồi.', 'Her face is clear: 记得 is right.'), words: ['记得'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '忘', under: thing('knforget', .95), no: V('Chỉ có dấu hỏi: 忘 đúng rồi.', 'Only a question mark: 忘 is right.'), words: ['忘'] },
        { hz: '小时候', under: thing('knsmall', .95), no: V('Cô bé trước ngôi nhà xưa: 小时候 đúng rồi.', 'The little girl by the old house: 小时候 is right.'), words: ['小时候'] },
        { hz: '忘', under: thing('knrecall', .95), lies: true, truth: '记得', words: ['忘', '记得'] },
      ] },
    ],
  })),
  ga_hear2: inside(2, hearFour({
    ...HEAR, row: MEMORIES, calls: MEMORY_CALLS, next: 'ga_say', name: () => SOMEBODY, stand: () => {}, label: V('Nghe rồi tìm kỷ niệm', 'Listen and find the memory'),
    say: V('Mỗi câu là một kỷ niệm. Nghe rồi tới đúng tấm ảnh!', 'Every line is a memory. Listen, and go to its photograph!'),
    after: V('Bốn câu, bốn kỷ niệm!', 'Four lines, four memories!'),
  })),
  ga_say: inside(2, counted(() => { turnA = 0; }, errands(beside(askFamily), {
    who: 'wukong', words: ['奶奶', '妻子', '小时候', '她', '你', '他', '住', '这儿'], whole: true, next: 'ga_ink2',
    after: V('Căn bếp ngày xưa đã trở lại, và đường ngoài cửa sổ dài thêm!', 'The old kitchen is back, and the road outside the window is longer!'), rounds: NAMES_OF,
  }))),
  ga_ink2: inside(2.5, mend({
    who: 'tripitaka', words: ['从小', '小时候', '记得', '忘'], hide: true, next: 'ga_pig',
    get only() { return { 候: PARTS.候, ...gaps({ 从: [2, 3], 记: [2, 3, 4], 忘: [3, 4, 5, 6] }) }; },
    holes: [
      { hz: '从小', at: 0, caption: V('từ nhỏ', 'since childhood'), line: '从小' },
      { hz: '小时候', at: 2, caption: V('hồi nhỏ', 'when little'), line: '小时候' },
      { hz: '记得', at: 0, caption: V('nhớ', 'to remember'), line: '记得' },
      { hz: '忘了', at: 0, caption: V('quên rồi', 'forgot'), line: lineOf('gk_forget') },
    ],
    say: i => [V('Viết vào lưng khung ảnh, từ trí nhớ! “Từ nhỏ”: chữ đầu.', 'Write on the back of the frames, from memory! “Since childhood”: the first one.'), V('“Hồi nhỏ”: phần còn thiếu của chữ cuối.', '“When little”: what is missing from the last one.'), V('“Nhớ”: chữ đầu, có lời nói bên trái.', '“To remember”: the first one, with speech on its left.'), V('“Quên rồi”: mất khỏi trái tim.', '“Forgot”: lost from the heart.')][i],
    after: V('Viết ra rồi thì khó mà quên!', 'Once it is written down, it is hard to forget!'),
  })),
  ga_pig: inside(2.5, readable(lies({
    words: ['妻子', '奶奶', '忘', '小时候'], next: 'ga_end',
    say: V('Lượt hai: Bát Giới lồng tiếng cho từng tấm ảnh. Người trong góc có nói thế không: 对 hay 不对?', 'Second pass: Pigsy speaks for each photograph. Would the one in the corner say that? 对 or 不对?'),
    after: V('Tiếng nào người nấy! Bức ảnh gia đình đã đủ.', 'Every voice is with its speaker! The family photograph is complete.'),
    rounds: [
      { line: lineOf('gk_wife'), honest: true, words: ['妻子'], no: V('Ông nói về bà: 我的妻子 là đúng!', 'He speaks of her: 我的妻子 is true!'), scene: pig('knwife') },
      { line: lineOf('gk_wife'), honest: false, words: ['妻子'], no: V('Lần này An An nói cơ mà! Với cô ấy, bà là 奶奶.', 'This time it is An! To her, the woman is 奶奶.'), scene: pig('kngran') },
      { line: lineOf('gk_small'), honest: true, words: ['小时候'], no: V('Cô bé trước ngôi nhà xưa: 我小时候住在这儿 là đúng!', 'The little girl by the old house: 我小时候住在这儿 is true!'), scene: pig('knsmall') },
      { line: lineOf('gk_forget'), honest: false, words: ['忘'], no: V('Khuôn mặt bà hiện rõ mồn một: ông đâu có 忘!', 'Her face is as clear as day: he has not 忘!'), scene: pig('knrecall') },
    ],
  }))),
  ga_end: inside(3, {
    who: 'wukong', read: true, apart: true, next: 'gb_intro', watch: () => ROOM, card: () => wonCard(KITCHEN_A, g),
    enter: () => { show('knrecall', -2.3, -3.5, .85); grandpa(-.75, -2.9, { r: -.1, mood: 'cheer' }); an(.8, -2.6, { r: -.3, mood: 'cheer' }); it(2.2, -2.5, { r: -.5, mood: 'cheer' }); place(4.9, .7); tomorrow(...KITCHEN_A); sfx.win(); },
    say: V('Bức ảnh gia đình đã đủ tên. Nghỉ ở đây, hay hỏi xem hôm nay là sinh nhật ai?', 'The family photograph has all its names. Rest here, or find out whose birthday it is?'),
  }),
};

// ---- Chapter 26B: Two kinds of 过 --------------------------------------------------------------------------------------------------------
const DAYS: Row = {
  happy: one(0, 'knhappy', 'Khuôn mặt cười tít mắt: 快乐.', 'A face laughing with joy: 快乐.'),
  year: one(1, 'knyear', 'Pháo hoa, đèn lồng đỏ và tuyết: 过年.', 'Fireworks, red lanterns and snow: 过年.'),
  small: one(2, 'knsmall', 'Đây là ảnh hồi nhỏ, không ai nhắc tới.', 'This one is from childhood. Nobody spoke of it.'),
  cake: one(3, 'kncake', 'Bánh kem và ba ngọn nến: 生日.', 'A cake with three candles: 生日.'),
};
const DAY_CALLS: Call[] = [
  { need: 'year', words: ['过年'], short: 'gk_year', full: 'gk_year_not', meant: V('我们回家过年: về nhà ĂN TẾT.', '我们回家过年: going home for NEW YEAR.') },
  { need: 'cake', words: ['生日'], short: 'gk_bday', full: 'gk_bday_not', meant: V('今天是我的生日: hôm nay là SINH NHẬT mình.', '今天是我的生日: today is my BIRTHDAY.') },
  { need: 'happy', words: ['快乐'], short: 'gk_happy', full: 'gk_happy_not', meant: V('她非常快乐: bạn ấy rất VUI.', '她非常快乐: she is very HAPPY.') },
];
const STRIPS: Row = {
  third: one(0, 'knthird', 'Ba con dấu, con dấu thứ ba màu đỏ: 第三次.', 'Three stamps, and the third is red: 第三次.'),
  party: one(1, 'knparty', 'Cả nhà quanh bánh kem, tiệc đang diễn ra: 过生日.', 'All of them around a cake, right now: 过生日.'),
  year: one(2, 'knyear', 'Đây là năm mới, không ai nhắc tới.', 'This is New Year. Nobody spoke of it.'),
  rode: one(3, 'knrode', 'Đã xuống xe, có dấu tích: 坐过.', 'Off the bus again, with a tick: 坐过.'),
};
const STRIP_CALLS: Call[] = [
  { need: 'rode', words: ['过'], short: 'gk_rode', full: 'gk_rode_not', meant: V('我坐过公交车: 过 nói nhẹ, sau 坐: TỪNG đi rồi.', '我坐过公交车: a light 过 after 坐: HAVE ridden before.') },
  { need: 'third', words: ['次'], short: 'gk_third', full: 'gk_third_not', meant: V('这是我第三次来: LẦN thứ ba mình đến.', '这是我第三次来: my third TIME here.') },
  { need: 'party', words: [SPEND], short: 'gk_party', full: 'gk_party_not', meant: V('我们在家过生日: 过 nói rõ, trước 生日: MỪNG, trải qua ngày ấy.', '我们在家过生日: a full 过 before 生日: to SPEND that day.') },
];

let turnB = 0;
const askDays = (): void => { an(-3.5, .2, { r: .4 }); show((['knrode', 'knparty', 'kncake'] as const)[turnB], 3.6, -.3, .62); if (turnB === 0) show('knthird', 3.6, -2.4, .62); };
const dayAct = (got: string[], right: boolean): void => {
  // A wrong holiday brings all of New Year into the kitchen.
  shows(right ? (['knrode', 'knparty', 'kncake'] as const)[turnB] : got.some(x => x === '年' || x === '新年') ? 'knparade' : 'knforget', right); if (right) turnB++;
};
const DAYS_OF: Errand[] = [
  { slots: [['她坐过', '她没有坐过'], ['一次', '三次'], ['公交车', '飞机']], want: ['她坐过', '三次', '公交车'], about: ['过', '次', '公交车'], line: lineOf('gk_three_rides'), does: dayAct,
    say: V('Đếm dấu trên vé của An An: một, hai, ba! Kể lại: BẠN ẤY ĐÃ ĐI XE BUÝT BA LẦN.', 'Count the stamps on An’s ticket: one, two, three! Say: SHE HAS RIDDEN THE BUS THREE TIMES.'), said: V('Dải ký ức đầu tiên dính lên tấm vé! Còn bữa tiệc này?', 'The first strip of memory sticks to the ticket! And this party?'),
    gag: got => told(`Bạn ấy ${{ 她坐过: 'đã đi', 她没有坐过: 'chưa từng đi' }[got[0]]} ${{ 公交车: 'xe buýt', 飞机: 'máy bay' }[got[2]]} ${{ 一次: 'một', 三次: 'ba' }[got[1]]} lần.`, `She has ${{ 她坐过: '', 她没有坐过: 'not ' }[got[0]]}been on a ${{ 公交车: 'bus', 飞机: 'plane' }[got[2]]} ${{ 一次: 'once', 三次: 'three times' }[got[1]]}.`, [
      V('Thế dấu trên vé ở đâu ra? Đi rồi thì nói 坐过!', 'Then where do the stamps come from? She has: 坐过!'), V('Đếm lại nào: có ba con dấu, tức là 三次.', 'Count again: there are three stamps, so 三次.'), V('Bát Giới dang tay làm cánh, đâm vào chồng nồi. Trên vé vẽ 公交车!', 'Pigsy spreads his arms like wings and lands in the pots. The ticket shows a 公交车!')], got, ['她坐过', '三次', '公交车']) },
  { slots: [['明年', '今天'], ['我们过', '我们不过'], ['年', '生日']], want: ['今天', '我们过', '生日'], about: ['今天', SPEND, '生日'], line: lineOf('gk_today_party'), does: dayAct,
    say: V('Có bánh, có nến, có cả nhà! Báo cho mọi người: HÔM NAY CHÚNG MÌNH MỪNG SINH NHẬT!', 'A cake, candles, everybody here! Tell them all: TODAY WE ARE SPENDING A BIRTHDAY TOGETHER!'), said: V('Dải ký ức thứ hai! Giờ chúc một câu cho trọn.', 'The second strip of memory! Now for the wish itself.'),
    gag: got => told(`${{ 明年: 'Năm sau', 今天: 'Hôm nay' }[got[0]]} chúng mình ${{ 我们过: '', 我们不过: 'không ' }[got[1]]}${{ 年: 'ăn Tết', 生日: 'mừng sinh nhật' }[got[2]]}.`, `${{ 明年: 'Next year', 今天: 'Today' }[got[0]]} we do ${{ 我们过: '', 我们不过: 'not ' }[got[1]]}celebrate ${{ 年: 'New Year', 生日: 'a birthday' }[got[2]]}.`, [
      V('Đợi tới năm sau thì nến chảy hết! Tiệc là 今天.', 'By next year the candles will have melted! The party is 今天.'), V('Bát Giới buồn bã thổi tắt nến. Có mừng chứ: 我们过!', 'Pigsy sadly blows the candles out. But we do: 我们过!'), V('Cả đoàn múa lân ập vào căn bếp bé tí! Bánh có nến là 生日.', 'A whole lion dance bursts into the tiny kitchen! A cake with candles is a 生日.')], got, ['今天', '我们过', '生日']) },
  { slots: [['新年', '生日'], ['快乐', '很忙']], want: ['生日', '快乐'], about: ['生日', '快乐'], line: lineOf('gk_hbd'), does: dayAct,
    say: V('Chưa ai chịu nói sinh nhật của ai. Thì cứ chúc trước: CHÚC MỪNG SINH NHẬT!', 'Nobody will say whose birthday it is. Wish them well all the same: HAPPY BIRTHDAY!'),
    gag: got => told(`${{ 新年: 'Năm mới', 生日: 'Sinh nhật' }[got[0]]} ${{ 快乐: 'vui vẻ', 很忙: 'rất bận' }[got[1]]}!`, `${{ 新年: 'The New Year', 生日: 'The birthday' }[got[0]]} is ${{ 快乐: 'happy', 很忙: 'very busy' }[got[1]]}!`, [
      V('Trống nổi lên, con lân lại nhảy vào bếp! Đây là SINH NHẬT: 生日.', 'The drums start up and the lion dances back in! This is a BIRTHDAY: 生日.'), V('Bận thật, nhưng ai lại chúc thế! Vui vẻ là 快乐.', 'True enough, but that is no wish! Happy is 快乐.')], got, ['生日', '快乐']) },
];

const TWO: Record<string, Step> = {
  gb_intro: inside(3, halves(tell({
    who: 'villager', name: () => AN, line: () => 'gk_whose', next: 'gb_teach1', watch: ROOM,
    enter: () => { fresh(); show('kncake', -2.3, -3.5, .85); an(-.6, -2.7, { r: -.2, mood: 'wave' }); grandpa(1, -2.9, { r: -.3 }); it(2.4, -2.5, { r: -.5 }); place(4.9, .7); },
    text: () => V('Trên bếp có bánh kem, trên tường có ảnh Tết. Ông đang chuẩn bị một bữa tiệc, nhưng hỏi của ai thì ông chỉ cười. Hai tấm ảnh bị lẫn vào nhau rồi!', 'There is a cake on the stove, and New Year on the wall. Grandfather is getting a party ready, and only smiles when asked for whom. And the photographs are all mixed up!'),
  }))),
  gb_teach1: inside(3, teach({
    who: 'sandy', next: 'gb_signs1',
    list: [
      { ch: '生', word: '生日', say: V('Mầm cây chui lên khỏi mặt đất: 生, sinh ra. 生日, SINH NHẬT!', 'A shoot comes out of the ground: 生, to be born. 生日, a BIRTHDAY!'), does: scene('kncake') },
      { ch: '年', word: '过年', say: V('过 qua + 年 năm: 过年, ĂN TẾT!', '过 to pass + 年 a year: 过年, to celebrate NEW YEAR!'), does: scene('knyear') },
      { ch: '乐', word: '快乐', say: V('快 + 乐 niềm vui: 快乐, VUI VẺ!', '快 + 乐, joy: 快乐, HAPPY!'), does: scene('knhappy') },
    ],
    after: V('生日 là sinh nhật, 过年 là ăn Tết, 快乐 là vui vẻ.', '生日 is a birthday, 过年 to celebrate New Year, 快乐 happy.'),
  })),
  gb_signs1: inside(3, impostor({
    who: 'sandy', words: ['生日', '过年', '快乐'], next: 'gb_hear1',
    say: V('Tách ảnh Tết ra khỏi ảnh sinh nhật! Tấm biển nào sai?', 'Sort New Year from the birthday! Which sign is wrong?'),
    after: V('Tết ra Tết, sinh nhật ra sinh nhật! Giờ nghe nhé.', 'New Year is New Year, and a birthday is a birthday! Now listen.'),
    rounds: [
      { said: V('Đúng! Pháo hoa với đèn lồng là 过年. Thêm lượt nữa.', 'Right! Fireworks and lanterns are 过年. Once more.'), stands: [
        { hz: '生日', under: thing('kncake', .95), no: V('Bánh kem có nến: 生日 đúng rồi.', 'A cake with candles: 生日 is right.'), words: ['生日'] },
        { hz: '快乐', under: thing('knhappy', .95), no: V('Cười tít mắt: 快乐 đúng rồi.', 'A face laughing with joy: 快乐 is right.'), words: ['快乐'] },
        { hz: '生日', under: thing('knyear', .95), lies: true, truth: '过年', words: ['生日', '过年'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '过年', under: thing('kncake', .95), lies: true, truth: '生日', words: ['过年', '生日'] },
        { hz: '过年', under: thing('knyear', .95), no: V('Pháo hoa và đèn lồng: 过年 đúng rồi.', 'Fireworks and lanterns: 过年 is right.'), words: ['过年'] },
        { hz: '快乐', under: thing('knhappy', .95), no: V('Cười tít mắt: 快乐 đúng rồi.', 'A face laughing with joy: 快乐 is right.'), words: ['快乐'] },
      ] },
    ],
  })),
  gb_hear1: inside(3, hearFour({
    ...HEAR, row: DAYS, calls: DAY_CALLS, next: 'gb_ink1', name: () => AN, stand: () => {}, label: V('Nghe rồi tìm ngày vui', 'Listen and find the day'),
    say: V('An An kể về những ngày vui. Câu này là tấm ảnh nào?', 'An speaks of happy days. Which photograph does she mean?'),
    after: V('Không lẫn ngày nào với ngày nào!', 'Not one day mixed up with another!'),
  })),
  gb_ink1: inside(3, mend({
    who: 'tripitaka', words: ['生日', '过年', '快乐'], trace: true, hide: true, next: 'gb_teach2',
    get only() { return gaps({ 生: [2, 3, 4], 年: [3, 4, 5], 乐: [2, 3, 4] }); },
    holes: [
      { hz: '生日', at: 0, caption: V('sinh nhật', 'birthday'), line: '生日' },
      { hz: '过年', at: 1, caption: V('ăn Tết', 'to celebrate New Year'), line: '过年' },
      { hz: '快乐', at: 1, caption: V('vui vẻ', 'happy'), line: '快乐' },
    ],
    say: i => [V('Kem dính đầy nhãn ảnh! “Sinh nhật”: 生.', 'There is cream all over the labels! “Birthday”: 生.'), V('“Ăn Tết”: 年.', '“To celebrate New Year”: 年.'), V('“Vui vẻ”: 乐.', '“Happy”: 乐.')][i],
    after: V('Nhãn sạch rồi. Nhưng có một chữ xuất hiện ở hai nơi...', 'The labels are clean. But one character turns up in two places...'),
  })),
  gb_teach2: inside(3, teach({
    who: 'tripitaka', next: 'gb_signs2',
    list: [
      { ch: '过', word: '过', say: V('SAU động từ, nói nhẹ: 坐过, TỪNG ngồi rồi. Chuyến đi đã xong!', 'AFTER a verb, said lightly: 坐过, HAVE ridden. The ride is over!'), does: scene('knrode') },
      { ch: '过', word: SPEND, say: V('Vẫn chữ ấy, đứng TRƯỚC một ngày, nói rõ: 过生日, MỪNG sinh nhật!', 'The same character BEFORE a day, said in full: 过生日, to SPEND a birthday!'), does: scene('knparty') },
      { ch: '次', word: '次', say: V('冫 hai chấm + 欠 há miệng đếm: một 次, một LẦN!', '冫 two drops + 欠, an open mouth, counting: one 次, one TIME!'), does: scene('knthird') },
    ],
    after: V('坐过: từng đi. 过生日: mừng sinh nhật. Một chữ, hai từ! Nhìn xem nó đứng ở đâu.', '坐过: have ridden. 过生日: to spend a birthday. One character, two words! Look at where it stands.'),
  })),
  gb_signs2: inside(3, impostor({
    who: 'sandy', words: ['过', SPEND, '次'], next: 'gb_hear2',
    say: V('Chuyện đã xong hay ngày đang mừng? Tấm biển nào sai?', 'Something done before, or a day being spent? Which sign is wrong?'),
    after: V('Hai chữ 过 đã về đúng ảnh! Giờ phân biệt bằng tai.', 'Both 过 are with the right picture! Now tell them apart by ear.'),
    rounds: [
      { said: V('Đúng! Tiệc đang diễn ra: 过生日. Thêm lượt nữa.', 'Right! The party is going on: 过生日. Once more.'), stands: [
        { hz: '坐过车', under: thing('knparty', .95), lies: true, truth: lineOf('gk_s_party'), words: ['过', SPEND] },
        { hz: '第三次', under: thing('knthird', .95), no: V('Con dấu thứ ba màu đỏ: 第三次 đúng rồi.', 'The third stamp is the red one: 第三次 is right.'), words: ['次'] },
        { hz: '坐过车', under: thing('knrode', .95), no: V('Đã xuống xe, có dấu tích: 坐过车 đúng rồi.', 'Off the bus, with a tick: 坐过车 is right.'), words: ['过'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '过生日', under: thing('knparty', .95), no: V('Cả nhà quanh bánh kem: 过生日 đúng rồi.', 'All of them around the cake: 过生日 is right.'), words: [SPEND] },
        { hz: '过生日', under: thing('knrode', .95), lies: true, truth: lineOf('gk_s_rode'), words: ['过', SPEND] },
        { hz: '第三次', under: thing('knthird', .95), no: V('Con dấu thứ ba màu đỏ: 第三次 đúng rồi.', 'The third stamp is the red one: 第三次 is right.'), words: ['次'] },
      ] },
    ],
  })),
  gb_hear2: inside(3, hearFour({
    ...HEAR, row: STRIPS, calls: STRIP_CALLS, next: 'gb_ink2', name: () => AN, stand: () => {}, label: V('Nghe cả câu', 'Hear the whole line'),
    say: V('Nghe cả câu, rồi chọn cảnh. 过 nào đây: đã từng, hay đang mừng?', 'Hear the whole line, then pick the scene. Which 过 is it: done before, or being spent?'),
    after: V('Tai bạn thính thật: cùng một chữ, hai chuyện khác nhau!', 'What good ears: the same character, two different things!'),
  })),
  gb_ink2: inside(3, mend({
    who: 'tripitaka', words: ['过', '次'], hide: true, next: 'gb_say',
    get only() { return gaps({ 过: [3, 4, 5], 次: [2, 3, 4, 5] }); },
    holes: [
      { hz: '坐过车', at: 1, caption: V('từng đi xe rồi', 'have ridden before'), line: lineOf('gk_s_rode') },
      { hz: '第三次', at: 2, caption: V('lần thứ ba', 'the third time'), line: '次' },
    ],
    say: i => [V('Dải ký ức thứ nhất, từ trí nhớ! “TỪNG đi xe rồi”: chữ sau 坐.', 'The first strip, from memory! “HAVE ridden before”: what follows 坐?'), V('“LẦN thứ ba”: chữ cuối.', '“The third TIME”: the last one.')][i],
    after: V('坐过车, 第三次. Chuyến xe ấy không ai lấy đi được nữa.', '坐过车, 第三次. Nobody can take that ride away now.'),
  })),
  gb_say: inside(3, counted(() => { turnB = 0; }, errands(beside(askDays), {
    who: 'wukong', words: ['过', SPEND, '次', '生日', '快乐', '公交车', '今天'], whole: true, next: 'gb_ink3',
    after: V('Ngọn nến bập bùng, như thể có ai ngoài cửa vừa bấm còi: bíp!', 'The candles flicker, as if somebody outside had just honked: beep!'), rounds: DAYS_OF,
  }))),
  gb_ink3: inside(3, mend({
    who: 'tripitaka', words: [SPEND, '生日'], hide: true, next: 'gb_pig',
    get only() { return gaps({ 过: [3, 4, 5], 生: [2, 3, 4] }); },
    holes: [{ hz: '过生日', at: [0, 1], caption: V('mừng sinh nhật', 'to spend a birthday'), line: lineOf('gk_s_party') }],
    say: () => V('Dải ký ức thứ hai, từ trí nhớ! “MỪNG sinh nhật”: ba chữ, hai chữ đầu bị mất.', 'The second strip, from memory! “To SPEND a birthday”: the first two of three are gone.'),
    after: V('Hai dải ký ức, hai chữ 过: một chuyến xe đã đi, một ngày đang vui.', 'Two strips, two 过: a ride that is over, and a day that is going on.'),
  })),
  gb_pig: inside(3, readable(lies({
    words: ['过', SPEND, '次', '过年'], next: 'gb_end',
    say: V('Lượt hai: ảnh đã đổi! Bát Giới thuyết minh. Khớp thì tới 对, không khớp thì tới 不对!', 'Second pass: new photographs! Pigsy explains them. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới hết việc thuyết minh, chuyển sang trông bánh kem. Không ổn lắm...', 'No more explaining for Pigsy. He now guards the cake. That may not end well...'),
    rounds: [
      { line: lineOf('gk_been_school'), honest: true, words: ['过'], no: V('Đã tới trường, có dấu tích: 去过 là đúng!', 'The visit to the school has its tick: 去过 is true!'), scene: pig('knschool') },
      { line: lineOf('gk_party'), honest: false, words: [SPEND], no: V('Pháo hoa với đèn lồng thế kia là 过年, không phải 过生日!', 'Fireworks and lanterns: that is 过年, not 过生日!'), scene: pig('knyear') },
      { line: lineOf('gk_first'), honest: false, words: ['次'], no: V('Con dấu đỏ ghi số 3: 第三次 cơ!', 'The red stamp says 3: it is 第三次!'), scene: pig('knthird') },
      { line: lineOf('gk_year'), honest: true, words: ['过年'], no: V('Nhà có pháo hoa, đèn lồng: 过年 là đúng!', 'Home, fireworks and lanterns: 过年 is true!'), scene: pig('knyear') },
    ],
  }))),
  gb_end: inside(3, {
    who: 'wukong', read: true, apart: true, next: 'gc_intro', watch: () => ROOM, card: () => wonCard(KITCHEN_B, g),
    enter: () => { show('knrode', -2.9, -3.7, .75); show('knparty', -1.1, -3.9, .75); an(.5, -2.6, { r: -.2, mood: 'cheer' }); grandpa(1.8, -2.9, { r: -.3, mood: 'cheer' }); it(3, -2.5, { r: -.5, mood: 'cheer' }); place(4.9, .7); tomorrow(...KITCHEN_B); sfx.win(); },
    say: V('Hai dải ký ức đã nằm trên vé. Nghỉ ở đây, hay mở quyển sổ giao mì của bà?', 'Two strips of memory are on the ticket. Rest here, or open Grandma’s delivery book?'),
  }),
};

// ---- Chapter 26C: The delivery book ----------------------------------------------------------------------------------------------------------
const MONTHS: Row = {
  some: one(0, 'knsome', 'Cả tháng chỉ có bốn tô: 有时候.', 'Four bowls in the whole month: 有时候.'),
  every: one(1, 'knevery', 'Không sót một ngày nào: 每天.', 'Not one day left out: 每天.'),
  deliver: one(2, 'kndeliver', 'Đây không phải tờ lịch, không ai nhắc tới.', 'This is no calendar. Nobody spoke of it.'),
  often: one(3, 'knoften', 'Gần kín cả tháng, chỉ trống bốn ngày: 经常.', 'Nearly full, with only four days off: 经常.'),
};
const MONTH_CALLS: Call[] = [
  { need: 'often', words: ['经常'], short: 'gk_often', full: 'gk_often_not', meant: V('我经常坐车: THƯỜNG XUYÊN, nhưng không phải ngày nào cũng thế.', '我经常坐车: OFTEN, though not every single day.') },
  { need: 'some', words: ['有时候'], short: 'gk_some', full: 'gk_some_not', meant: V('我有时候走路: THỈNH THOẢNG thôi.', '我有时候走路: only SOMETIMES.') },
  { need: 'every', words: ['每'], short: 'gk_every', full: 'gk_every_not', meant: V('我每天都来: NGÀY NÀO cũng tới.', '我每天都来: EVERY day.') },
];
const SLIPS: Row = {
  news: one(0, 'knnews', 'Ông có chuyện nóng hổi cần kể: 事情.', 'He has something that must be told: 事情.'),
  deliver: one(1, 'kndeliver', 'Bà cầm đèn đưa An An về tận nhà: 送.', 'Grandma sees An home with a lantern: 送.'),
  week: one(2, 'knweek', 'Mũi tên chỉ xuống tuần sau: 下周.', 'The arrow points down at next week: 下周.'),
  cake: one(3, 'kncake', 'Đây là bánh sinh nhật, không ai nhắc tới.', 'This is the birthday cake. Nobody spoke of it.'),
};
const SLIP_CALLS: Call[] = [
  { need: 'deliver', words: ['送'], short: 'gk_deliver', full: 'gk_deliver_not', meant: V('我送你回家: ĐƯA bạn về nhà.', '我送你回家: SEEING you home.') },
  { need: 'news', words: ['事情'], short: 'gk_news', full: 'gk_news_not', meant: V('我有事情要告诉你: có CHUYỆN muốn nói.', '我有事情要告诉你: there is SOMETHING to tell.') },
  { need: 'week', words: ['周'], short: 'gk_week', full: 'gk_week_not', meant: V('下周见: TUẦN sau gặp.', '下周见: see you next WEEK.') },
];

let turnC = 0;
const askBook = (): void => { an(-3.5, .2, { r: .4 }); if (turnC === 0) show('knbook', 3.6, .1, .9); else { granny(3.3, .3, { r: -.4 }); show('knback', 3.6, -1.9, .7); } };
const bookAct = (_: string[], right: boolean): void => {
  clearCloth(); an(-1.7, .4, { r: .4, mood: right ? 'cheer' : 'sad' });
  if (turnC === 0) { if (right) { granny(.3, .4, { mood: 'wave' }); show('noodles', 1.9, .2, .9); } else show('knsome', 1, .1, 1.05); } else { show('busopen', 2.1, -.9, .85); granny(.3, .5, { r: right ? .5 : 0, mood: right ? 'cheer' : 'sad' }); }
  poof(right); if (right) turnC++;
};
const BOOK_OF: Errand[] = [
  { slots: [['奶奶', '爷爷'], ['明年', '每周'], ['送面条儿', '卖面条儿']], want: ['奶奶', '每周', '送面条儿'], about: ['奶奶', '每', '送'], line: lineOf('gk_weekly'), does: bookAct,
    say: V('Tuần nào trong sổ cũng có vết tô mì, nét chữ của bà. Đọc to: TUẦN NÀO BÀ CŨNG ĐI GIAO MÌ!', 'There is a bowl in every week of the book, in Grandma’s hand. Read it out: EVERY WEEK, GRANDMA DELIVERS NOODLES!'), said: V('Cửa mở! Bà vừa giao xong tô cuối, và lỡ mất chuyến xe về.', 'The door opens! She has just delivered the last bowl, and missed the bus home.'),
    gag: got => told(`${{ 奶奶: 'Bà nội', 爷爷: 'Ông nội' }[got[0]]} ${{ 明年: 'năm sau', 每周: 'mỗi tuần' }[got[1]]} ${{ 送面条儿: 'giao', 卖面条儿: 'bán' }[got[2]]} mì.`, `${{ 奶奶: 'Grandma', 爷爷: 'Grandpa' }[got[0]]} ${{ 明年: 'next year', 每周: 'every week' }[got[1]]} ${{ 送面条儿: 'delivers', 卖面条儿: 'sells' }[got[2]]} noodles.`, [
      V('Ông xua tay: ông chỉ biết nấu, còn chân bà mới dẻo. 奶奶!', 'He waves it off: he only cooks, the good legs are hers. 奶奶!'), V('Để tới năm sau thì mì nở hết! Tuần nào cũng có: 每周.', 'By next year the noodles will be mush! It is in every week: 每周.'), V('Bát Giới liền đòi tính tiền. Bà có lấy đồng nào đâu: 送!', 'Pigsy starts writing bills. She never took a coin: 送!')], got, ['奶奶', '每周', '送面条儿']) },
  { slots: [['他们', '我们'], ['送你', '等你'], ['回家', '上班']], want: ['我们', '送你', '回家'], about: ['我们', '送', '家'], line: lineOf('gk_we_take'), does: bookAct,
    say: V('Bà đưa cả làng về nhà, còn ai đưa bà? Trả bà tấm vé khứ hồi, và nói: CHÚNG CON ĐƯA BÀ VỀ NHÀ!', 'She has seen everybody home. Who sees her home? Give her back her return ticket, and say: WE WILL TAKE YOU HOME!'),
    gag: got => told(`${{ 他们: 'Họ', 我们: 'Chúng con' }[got[0]]} ${{ 送你: 'đưa bà', 等你: 'đợi bà' }[got[1]]} ${{ 回家: 'về nhà', 上班: 'đi làm' }[got[2]]}.`, `${{ 他们: 'They', 我们: 'We' }[got[0]]} will ${{ 送你: 'take you', 等你: 'wait for you to go' }[got[1]]} ${{ 回家: 'home', 上班: 'to work' }[got[2]]}.`, [
      V('Bà ngó quanh: “Họ” là ai? Chính CHÚNG MÌNH đưa bà: 我们!', 'She looks around: who are “they”? WE will do it: 我们!'), V('Đợi thì bà đợi nhiều rồi. Lần này có người ĐƯA: 送你!', 'She has done enough waiting. This time she gets a LIFT: 送你!'), V('Bà nghỉ hưu rồi mà! Muộn thế này thì phải 回家.', 'But she is retired! At this hour one goes 回家.')], got, ['我们', '送你', '回家']) },
];

const THREE: Record<string, Step> = {
  gc_intro: inside(3, halves(tell({
    who: 'villager', name: () => GRANDPA, line: () => 'gk_news', next: 'gc_teach1', watch: ROOM,
    enter: () => { fresh(); show('knbook', -2.2, -3.2, 1.05); grandpa(-.6, -2.9, { r: -.2, mood: 'wave' }); an(.9, -2.6, { r: -.3 }); it(2.3, -2.5, { r: -.5 }); place(4.9, .7); },
    text: () => V('Ông lấy quyển sổ của bà từ dưới hũ gạo. Đã mấy tháng nay, bà đem mì cho từng hành khách lỡ xe. Tô trên bậu cửa sổ là của bà. Nhưng bà vẫn chưa về...', 'Grandfather takes Grandma’s book from under the rice jar. For months she has carried noodles to every passenger who missed the bus. The bowl on the windowsill is hers. But she is not back yet...'),
  }))),
  gc_teach1: inside(3, teach({
    who: 'sandy', next: 'gc_signs1',
    list: [
      { ch: '经', word: '经常', say: V('纟 sợi tơ dài mãi: 经. 经常, THƯỜNG XUYÊN!', '纟, a long silk thread: 经. 经常, OFTEN!'), does: scene('knoften') },
      { ch: '常', word: '经常', only: PARTS.常, say: V('Viết mảnh vải 巾 ở dưới: 经常!', 'Write the cloth 巾 at the bottom: 经常!'), does: scene('knoften') },
      { ch: '有', word: '有时候', say: V('有 có + 时候 lúc: có lúc thôi, THỈNH THOẢNG!', '有 there are + 时候 times: only SOMETIMES!'), does: scene('knsome') },
      { ch: '每', word: '每', say: V('Không sót một ngày: 每天, NGÀY NÀO cũng thế!', 'Not one day left out: 每天, EVERY day!'), does: scene('knevery') },
    ],
    after: V('经常: gần kín tháng. 有时候: vài hôm. 每天: không sót ngày nào.', '经常: nearly the whole month. 有时候: a few days. 每天: not one left out.'),
  })),
  gc_signs1: inside(3, impostor({
    who: 'sandy', words: ['经常', '有时候', '每'], next: 'gc_hear1',
    say: V('Mỗi tờ lịch là trọn một tháng. Đếm các tô mì: tấm biển nào sai?', 'Each calendar is one whole month. Count the bowls: which sign is wrong?'),
    after: V('Bạn đọc lịch như bà vậy! Giờ nghe thử.', 'You read calendars as well as Grandma! Now listen.'),
    rounds: [
      { said: V('Đúng! Bốn tô cả tháng là 有时候. Thêm lượt nữa.', 'Right! Four bowls in a month is 有时候. Once more.'), stands: [
        { hz: '经常', under: thing('knoften', .95), no: V('Chỉ trống bốn ngày: 经常 đúng rồi.', 'Only four days off: 经常 is right.'), words: ['经常'] },
        { hz: '每天', under: thing('knevery', .95), no: V('Kín cả tháng: 每天 đúng rồi.', 'The month is full: 每天 is right.'), words: ['每'] },
        { hz: '经常', under: thing('knsome', .95), lies: true, truth: '有时候', words: ['经常', '有时候'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '有时候', under: thing('knoften', .95), lies: true, truth: '经常', words: ['有时候', '经常'] },
        { hz: '有时候', under: thing('knsome', .95), no: V('Cả tháng có bốn tô: 有时候 đúng rồi.', 'Four bowls in the month: 有时候 is right.'), words: ['有时候'] },
        { hz: '每天', under: thing('knevery', .95), no: V('Kín cả tháng: 每天 đúng rồi.', 'The month is full: 每天 is right.'), words: ['每'] },
      ] },
    ],
  })),
  gc_hear1: inside(3, hearFour({
    ...HEAR, row: MONTHS, calls: MONTH_CALLS, next: 'gc_ink1', name: () => SOMEBODY, stand: () => {}, label: V('Nghe rồi chọn tờ lịch', 'Listen and pick the calendar'), button: V('Tờ này', 'This one'), next1: V('Đúng tờ đó! Nghe tiếp.', 'That is the one! Listen again.'),
    say: V('Mỗi hành khách tả tháng của mình. Tờ lịch nào HỢP NHẤT?', 'Each passenger describes a month. Which calendar fits BEST?'),
    after: V('Ngày nào cũng, thường xuyên, thỉnh thoảng: rõ như lịch!', 'Every day, often, sometimes: as clear as a calendar!'),
  })),
  gc_ink1: inside(3, mend({
    who: 'tripitaka', words: ['经常', '有时候', '每'], trace: true, hide: true, next: 'gc_teach2',
    get only() { return { 常: PARTS.常, ...gaps({ 有: [2, 3, 4, 5], 每: [2, 3, 4, 5, 6] }) }; },
    holes: [
      { hz: '经常', at: 1, caption: V('thường xuyên', 'often'), line: '经常' },
      { hz: '有时候', at: 0, caption: V('thỉnh thoảng', 'sometimes'), line: '有时候' },
      { hz: '每天', at: 0, caption: V('mỗi ngày', 'every day'), line: '每' },
    ],
    say: i => [V('Nước mì bắn vào sổ! “Thường xuyên”: phần 巾 của 常.', 'Broth has splashed the book! “Often”: the 巾 of 常.'), V('“Thỉnh thoảng”: 有.', '“Sometimes”: 有.'), V('“Mỗi ngày”: 每.', '“Every day”: 每.')][i],
    after: V('Sổ đọc được rồi. Còn mấy tờ giấy kẹp ở cuối.', 'The book can be read again. There are some slips at the back.'),
  })),
  gc_teach2: inside(3, teach({
    who: 'tripitaka', next: 'gc_signs2',
    list: [
      { ch: '周', word: '周', say: V('Khung bao quanh bảy ngày: một 周, một TUẦN!', 'A frame around seven days: one 周, one WEEK!'), does: scene('knweek') },
      { ch: '送', word: '送', say: V('辶 bước đi + 关: 送, GIAO tới, ĐƯA về!', '辶 walking + 关: 送, to DELIVER, to SEE home!'), does: scene('kndeliver') },
      { ch: '事', word: '事情', say: V('事 là việc, như trong 没事. Viết trọn nó!', '事 is a matter, as in 没事. Write all of it!'), does: scene('knnews') },
      { ch: '情', word: '事情', only: PARTS.情, say: V('Trái tim 忄 đã có. Viết 青: 事情, một CHUYỆN cần kể!', 'The heart 忄 is there. Write 青: 事情, SOMETHING to tell!'), does: scene('knnews') },
    ],
    after: V('周 là tuần, 送 là giao, là đưa, 事情 là chuyện, sự việc.', '周 is a week, 送 to deliver or see home, 事情 a matter.'),
  })),
  gc_signs2: inside(3, impostor({
    who: 'sandy', words: ['周', '送', '事情'], next: 'gc_hear2',
    say: V('Ba tờ giấy cuối sổ, một tên sai. Tờ nào?', 'Three slips from the back of the book, and one wrong name. Which one?'),
    after: V('Giấy nào tên nấy! Giờ nghe thôi.', 'Every slip has its name! Now just listen.'),
    rounds: [
      { said: V('Đúng! Có chuyện cần kể: 事情. Thêm lượt nữa.', 'Right! There is something to tell: 事情. Once more.'), stands: [
        { hz: '送', under: thing('knnews', .95), lies: true, truth: '事情', words: ['送', '事情'] },
        { hz: '下周', under: thing('knweek', .95), no: V('Mũi tên chỉ xuống tuần sau: 下周 đúng rồi.', 'The arrow points down at next week: 下周 is right.'), words: ['周'] },
        { hz: '送', under: thing('kndeliver', .95), no: V('Bà đưa An An về: 送 đúng rồi.', 'Grandma sees An home: 送 is right.'), words: ['送'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '下周', under: thing('knweek', .95), no: V('Mũi tên chỉ xuống tuần sau: 下周 đúng rồi.', 'The arrow points down at next week: 下周 is right.'), words: ['周'] },
        { hz: '事情', under: thing('kndeliver', .95), lies: true, truth: '送', words: ['事情', '送'] },
        { hz: '事情', under: thing('knnews', .95), no: V('Có chuyện cần kể: 事情 đúng rồi.', 'Something to tell: 事情 is right.'), words: ['事情'] },
      ] },
    ],
  })),
  gc_hear2: inside(3, hearFour({
    ...HEAR, row: SLIPS, calls: SLIP_CALLS, next: 'gc_say', name: () => GRANDPA, stand: () => {}, label: V('Nghe rồi tìm tờ giấy', 'Listen and find the slip'), button: V('Tờ này', 'This one'), next1: V('Đúng tờ đó! Nghe tiếp.', 'That is the one! Listen again.'),
    say: V('Ông đọc những câu bà hay nói. Câu này thuộc tờ nào?', 'Grandfather reads out what Grandma likes to say. Which slip does it belong to?'),
    after: V('Ngoài đường có tiếng chân. Mở sổ ra trang cuối nào!', 'There are steps in the street. Turn to the last page!'),
  })),
  gc_say: inside(3, counted(() => { turnC = 0; }, errands(beside(askBook), {
    who: 'wukong', words: ['每', '送', '奶奶', '我们', '家'], whole: true, next: 'gc_ink2',
    after: V('Bà cầm tấm vé khứ hồi mà ngày xưa bà đem cho người khác. Lần đầu tiên, bà ngồi ghế hành khách!', 'She holds the return ticket she once gave away. For the first time, she takes a passenger’s seat!'), rounds: BOOK_OF,
  }))),
  gc_ink2: inside(3, mend({
    who: 'tripitaka', words: ['周', '送', '事情'], hide: true, next: 'gc_pig',
    get only() { return { 情: PARTS.情, ...gaps({ 周: [2, 3, 4, 5, 6, 7], 送: [0, 1, 2, 3, 4, 5], 事: [5, 6, 7] }) }; },
    holes: [
      { hz: '下周', at: 1, caption: V('tuần sau', 'next week'), line: '周' },
      { hz: '送你', at: 0, caption: V('đưa bạn về', 'to see you home'), line: '送' },
      { hz: '事情', at: [0, 1], caption: V('sự việc, chuyện', 'a matter'), line: '事情' },
    ],
    say: i => [V('Viết tờ giấy cuối cho bà, từ trí nhớ! “Tuần sau”: chữ cuối.', 'Write the last slip for her, from memory! “Next week”: the last one.'), V('“ĐƯA bạn về”: chữ đầu.', '“To SEE you home”: the first one.'), V('“Chuyện cần kể”: chữ đầu, rồi phần còn thiếu cạnh trái tim.', '“Something to tell”: the first one, then what is missing beside the heart.')][i],
    after: V('Bà gấp tờ giấy, cất vào mũ lái xe.', 'She folds the slip and tucks it into her driver’s cap.'),
  })),
  gc_pig: inside(3, readable(lies({
    words: ['每', '有时候', '周', '送'], next: 'gc_bus',
    say: V('Lượt hai: Bát Giới giữ sổ thay bà. Hắn đọc có đúng không: 对 hay 不对?', 'Second pass: Pigsy keeps the book now. Does he read it right? 对 or 不对?'),
    after: V('Bà lấy lại quyển sổ. “Nghỉ hưu thì nghỉ hưu, sổ thì vẫn phải đúng!”', 'She takes the book back. “Retired or not, the book has to be right!”'),
    rounds: [
      { line: lineOf('gk_some'), honest: true, words: ['有时候'], no: V('Bốn tô cả tháng: 有时候 là đúng!', 'Four bowls in the month: 有时候 is true!'), scene: pig('knsome') },
      { line: lineOf('gk_every'), honest: false, words: ['每'], no: V('Nhìn mấy ô trống kìa: đâu phải 每天!', 'Look at the empty boxes: that is not 每天!'), scene: pig('knsome') },
      { line: lineOf('gk_deliver'), honest: false, words: ['送'], no: V('Tờ này là lịch tuần sau, có ai 送 ai đâu!', 'This is a calendar with next week on it. Nobody is 送 anybody!'), scene: pig('knweek') },
      { line: lineOf('gk_week'), honest: true, words: ['周'], no: V('Mũi tên chỉ xuống tuần sau: 下周 là đúng!', 'The arrow points down at next week: 下周 is true!'), scene: pig('knweek') },
    ],
  }))),
  gc_bus: inside(3, halves(tell({
    who: 'villager', name: () => GRANNY, line: () => 'gk_waited', next: 'gc_mail', watch: ROOM,
    enter: () => { show('knwaited', -2.3, -3.5, .95); granny(-.5, -2.8, { r: -.2, mood: 'wave' }); an(1.1, -2.6, { r: -.4 }); it(2.4, -2.5, { r: -.5, mood: 'cheer' }); place(4.9, .7); },
    text: () => V('“Bà nghỉ hưu rồi, có lần phải nằm viện. Chiếc xe đứng đợi ngoài cổng suốt đêm.” Vậy ra bánh kem, tô mì, cả bữa tiệc này đều cho CHIẾC XE: hôm nay là sinh nhật của nó!', '“After I retired, I was once in hospital. The bus stood waiting outside all night long.” So the cake, the bowl and the whole party are for THE BUS: today is its birthday!'),
  }))),
  gc_mail: inside(3, halves(tell({
    who: 'villager', name: () => GRANNY, line: () => 'gk_plane', next: 'gc_end', watch: ROOM,
    enter: () => { show('knmail', -2.3, -3.5, .95); granny(-.5, -2.8, { r: -.2 }); grandpa(1, -2.9, { r: -.3 }); an(2.3, -2.5, { r: -.5 }); place(4.9, .7); sfx.good(); },
    text: () => V('Trang cuối của quyển sổ là một tin nhắn từ nước ngoài: giờ đón ở sân bay! Có người đang trên đường về. Đừng cho chiếc xe biết vội, cứ đậy nắp tô mì lại đã.', 'The last page of the book is a message from abroad, with a time to be met at the airport! Somebody is on the way. Not a word to the bus yet, and keep the lid on that bowl.'),
  }))),
  gc_end: inside(3, {
    who: 'wukong', read: true, apart: true, next: 'ja_intro', watch: () => ROOM, card: () => wonCard(KITCHEN_C, g),
    buttons: () => [{ text: V('Chơi lại chặng này', 'Play this stage again'), key: 'N', press: () => to('ga_intro') }],
    enter: () => { show('busopen', -1.2, -4.6, .95); granny(-2.2, -2.9, { r: .2, mood: 'cheer' }); an(-.6, -2.5, { mood: 'cheer' }); show('knbowl', .8, -3.2, .95); it(2.2, -2.5, { r: -.4, mood: 'cheer' }); place(4.9, .7); tomorrow(...KITCHEN_C); sfx.win(); later(.6, () => say(lineOf('gk_we_take'))); },
    say: V('Bà lên xe, tô mì vẫn đậy kín. Sinh nhật ai thì mình biết rồi, suỵt! Chặng sau: sân bay.', 'Grandma is on board, and the bowl is still covered. We know whose birthday it is, but hush! Next stop: the airport.'),
  }),
};

for (const [steps, from] of [[ONE, 'ga_intro'], [TWO, 'gb_intro'], [THREE, 'gc_intro']] as const) onMeadow(steps, from, V('Căn bếp của người lái xe đầu tiên', 'The first driver’s kitchen'));
